import React, { useEffect, useMemo, useRef, useState } from "react";
import DeepSearchChat from "./deep-search-chat/DeepSearchChat.js";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { addMessage, selectChatSession, setChatSession, setIsFatchChatList } from "../../../store/slices/chatSessionSlice.js";
import { formatDateTime } from "../../../services/formatDate.js";
import { FaStopCircle } from "react-icons/fa";
import { selectFingerprint } from "../../../store/selectors/selectFingerprint.js";
import { chatSession, eventStrem, llmModelsList } from "../../../services/apiEndPoint.js";
import api from "../../../services/apiService.js";
import { toggleHeaderZIndex } from "../../../store/slices/headerZIndexSlice.js";
import { BASE_URL } from "../../../services/apiEnv.js";
import { useMultiSocketSession } from "../../../hooks/useMultiSocketSession.js";
import { openSettingsModal, selectSettings } from "../../../store/slices/settingsSlice.js";
import { selectRawModels, selectSelectedModel, setRawModels, setSelectedModel } from "../../../store/slices/llmModelsSlice.js";
import { buildMenu } from "../../../utils/llmModelConfig.js";
import { allowMultiple, errorMessageModal } from "../../../utils/static_utils.js";
import { selectAllSessions, setShowInstantLoader } from "../../../store/slices/multiSocketSlice.js";
import SubDropdown from "../../../component/Element/SubDropdown.js";
import SendIcon from "../../../component/Icons/SendIcon.js";
import { openWarningModal } from "../../../store/slices/warningModalSlice.js";
import useCheckCredits from "../../../hooks/useCheckCredits.js";
import LoaderIcon from "../../../component/Icons/LoaderIcon.js";
import { toast } from "react-toastify";
import { selectLearnMore } from "../../../store/selectors/selectLearnMore.js";
import { clearLearnMoreText, setLearnMoreText, setLearnMoreVisible } from "../../../store/slices/learnMoreSlice.js";
import { Resource } from "../../../utils/permission.js";
import { usePermissions } from "../../../hooks/usePermissions.js";

const Result: React.FC = () => {

    const dispatch = useDispatch()

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const bottomRef = useRef<any>(null);
    const arrowRef = useRef<HTMLDivElement | null>(null);
    const firstRevealRef = useRef(true);
    const lastScrollRef = useRef(0);
    const isTicking = useRef(false);
    const autoScrollResponse = useRef(true)

    const { title: label, messageList, chatSessionUUID, SocketStatus } = useSelector(selectChatSession)
    const { visitorId } = useSelector(selectFingerprint);
    const activeSessionCount = useSelector(selectAllSessions)
    const settings = useSelector(selectSettings)
    const rawModels = useSelector(selectRawModels)
    const selectedModel = useSelector(selectSelectedModel)
    const menuItems = useMemo(() => buildMenu(rawModels), [rawModels])
    const { text: learMoreText, visible: isLearnMoreVisible } = useSelector(selectLearnMore);

    const { checkCredits } = useCheckCredits();
    const { canAccess } = usePermissions()

    const [isColor, setIsColor] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isBottomVisible, setIsBottomVisible] = useState(true);
    const [isScrollMobSearchBar, setIsScrollMobSearchBar] = useState(false);
    const [activeTab, setActiveTab] = useState<string>("answer");
    const [isViewReportSidebar, setIsViewReportSidebar] = useState<boolean>(false);
    const [message, setMessage] = useState<string>("")
    const [isStopping, setIsStopping] = useState(false)
    const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true)
    const { text, visible, referenceUuid } = useSelector(selectLearnMore)

    const location = useLocation();
    const firstMessageRef = useRef<string | null>(location.state?.firstMessage || null);

    const { isOngoing, streamBuffer, showInstantLoader, messages, sendSocketMessage, isConnected } = useMultiSocketSession(chatSessionUUID || "", {
        autoConnect: true,
        setAsActive: true,
    });

    // Send initial message automatically when socket connects for a new chat
    useEffect(() => {
        if (isConnected && firstMessageRef.current && (SocketStatus === "Connected" || SocketStatus === "Info")) {
            const initialText = firstMessageRef.current;
            firstMessageRef.current = null; // Mark as sent to prevent re-sending

            // Replace router state so refresh doesn't trigger it again
            window.history.replaceState({}, document.title);

            // Optimistic update for the first message
            dispatch(addMessage([...messageList, {
                isTemporary: true,
                question: initialText,
                created_at: formatDateTime(new Date().toISOString())
            }]));

            const payload = {
                message: initialText,
                llm_client: selectedModel.llm_client,
                model: selectedModel.model_name,
                stream: true,
            };

            if (chatSessionUUID) {
                dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: true }));
                sendSocketMessage(chatSessionUUID, payload);
            }
        }
    }, [isConnected, SocketStatus, chatSessionUUID, sendSocketMessage, dispatch, messageList]);

    // Update allowed new connections
    const allowToNewConnection = activeSessionCount.filter((s) => s.isConnected).length <= allowMultiple;

    // Fetch chat session details
    useEffect(() => {
        if (visitorId && chatSessionUUID) fetchChatSessionDetails();
    }, [visitorId, chatSessionUUID]);

    // Adjust textarea height
    useEffect(() => {
        if (!textareaRef.current) return;
        const maxHeight = 220;
        const textarea = textareaRef.current;
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
        textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
    }, [message]);


    useEffect(() => {
        if (!bottomRef.current) return;

        const observer = new IntersectionObserver(([entry]) => {
            setIsBottomVisible(entry.isIntersecting);
            autoScrollResponse.current = entry.isIntersecting;
        }, { threshold: 0.1 });

        observer.observe(bottomRef.current);
        return () => observer.disconnect();
    }, [bottomRef, activeTab]);

    // Scroll handling for sticky header and mobile search bar
    useEffect(() => {
        const SCROLL_BUFFER = 30;
        const handleScroll = () => {

            const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
            const distanceToBottom = scrollHeight - scrollTop - clientHeight;
            if (distanceToBottom < 10) {
                setIsAutoScrollEnabled(true);
            } else {
                setIsAutoScrollEnabled(false);
            }

            const currentScrollY = window.scrollY;
            const width = window.innerWidth;
            let threshold;

            // mobile threshold
            if (width <= 640) {
                threshold = 128;
            } else if (width > 640 && width <= 1023) {
                threshold = 136;
            } else if (width > 1023 && width <= 1279) {
                threshold = 94;
            } else {
                threshold = 108;
            }


            if (!isTicking.current) {
                window.requestAnimationFrame(() => {
                    const lastScroll = lastScrollRef.current;

                    if (currentScrollY <= threshold) {
                        lastScrollRef.current = currentScrollY;
                        firstRevealRef.current = true;
                        isTicking.current = false;
                        return;
                    }


                    const scrollDiff = currentScrollY - lastScroll;

                    if (Math.abs(scrollDiff) > SCROLL_BUFFER) {

                        lastScrollRef.current = currentScrollY;
                    }
                    isTicking.current = false;
                });
                isTicking.current = true;
            }
        }
        // if (SocketStatus !== "Stream") {
        // }
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [SocketStatus])

    useEffect(() => {
        if (!arrowRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setIsColor(false);   // back to normal
                    }
                });
            },
            { threshold: 0.8 }
        );

        observer.observe(arrowRef.current);

        const handleMobScroll = () => {
            if (window.scrollY > 50) {
                setIsScrollMobSearchBar(true);
            } else {
                setIsScrollMobSearchBar(false);
            }
        }
        window.addEventListener("scroll", handleMobScroll);

        return () => {
            window.removeEventListener("scroll", handleMobScroll);
            observer.disconnect()
        }
    }, []);

    useEffect(() => {
        if (SocketStatus === "Stream") {
            setIsColor(true);

            if (isAutoScrollEnabled) {
                bottomRef.current?.scrollIntoView({ behavior: "instant" });
            }
        }
        if (SocketStatus === "Success") {
            setIsColor(false);
        }
    }, [SocketStatus, autoScrollResponse.current, streamBuffer]);

    const toggleSidebar = () => {
        setIsViewReportSidebar(prev => !prev);
        dispatch(toggleHeaderZIndex());
    };


    const handleSend = async () => {
        const trimmedMessage = message.trim();
        if (!isLearnMoreVisible || !checkCredits()) {
            if (!trimmedMessage || !checkCredits()) return;
        }

        // Optimistic update: Add the question to the UI immediately
        dispatch(addMessage([...messageList, {
            isTemporary: true,
            ...(visible && {
                follow_up_snippet: text,
                follow_up_reference_uuid: referenceUuid
            }),
            question: trimmedMessage,
            created_at: formatDateTime(new Date().toISOString())
        }]));
        
        const currentMessage = trimmedMessage;
        setMessage("");
        setActiveTab("answer");

        if (chatSessionUUID) dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: true }));

        dispatch(clearLearnMoreText())
        try {
            const payload = {
                message: currentMessage,
                llm_client: selectedModel.llm_client,
                model: selectedModel.model_name,
                stream: true,
                ...(visible && {
                    follow_up_snippet: text,
                    follow_up_reference_uuid: referenceUuid
                })
            };

            if (chatSessionUUID) {
                sendSocketMessage(chatSessionUUID, payload);
            }

        } catch (error) {
            console.error(error);
        }
        finally {
            if (chatSessionUUID) dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: false }));
        }
    };

    // while press enter to send message
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey && message.trim() !== "") {
            e.preventDefault();
            allowToNewConnection ? handleSend() : dispatch(openWarningModal(errorMessageModal));
        }
    };

    // fetch active chat history
    const fetchChatSessionDetails = async () => {
        dispatch(setIsFatchChatList(true))

        try {
            const res = await api.get(`${chatSession}${chatSessionUUID}/`, { visitor_id: visitorId });
            if (res.status == 200) {
                dispatch(addMessage(res.data.chat_history))
            }

        } catch (error) {
            dispatch(setChatSession({ chatSessionUUID: "", title: "" }));
            window.location.href = BASE_URL
        } finally {
            dispatch(setIsFatchChatList(false))
        }
    }

    const stopConversation = async () => {
        setIsStopping(true)
        const conversation_id = [...messages].reverse().find((ele) => ele.status == "Update")?.conversation_id
        const res = await api.delete(`${eventStrem}${chatSessionUUID}/?visitor_id=${visitorId}${conversation_id ? `&conversation_id=${conversation_id}` : ""}`)

        if (!messageList.length) return [];

        const lastTempIndex = [...messageList]
            .map((m) => m.isTemporary)
            .lastIndexOf(true);

        const targetIndex =
            lastTempIndex !== -1
                ? lastTempIndex
                : messageList.length - 1;

        const newList = messageList.map((msg, index) => {
            if (index === targetIndex) {
                return { ...msg, isEdit: msg.md_response == null };
            }
            return msg;
        });

        dispatch(setLearnMoreText({
            text: messageList[targetIndex].follow_up_snippet || "",
            referenceUuid: messageList[targetIndex].follow_up_reference_uuid || ""
        }));
        dispatch(setLearnMoreVisible(false));

        dispatch(
            addMessage([
                ...newList
            ])
        );
        setIsStopping(false)
    }

    useEffect(() => {
        fetchLLMModalList();
    }, []);

    const fetchLLMModalList = async () => {
        try {
            const res = await api.get(llmModelsList);
            dispatch(setRawModels(res.data.result));
        } catch (error) {
            console.error('Failed to fetch LLM models:', error);
        }
    }
    return (
        <div className="page-container w-full">

            {/* container */}
            <div className="container mx-auto px-5 sm:px-5 lg:px-6 lg:mt-4 xl:mt-5 min-h-[calc(100vh)] lg:min-h-[calc(100vh)] lg:h-full relative flex flex-col max-w-[933px]">
                <div className="grow">
                    {/* Tab Content */}
                    <div className="mt-4 px-0.5 sm:px-0">
                        {activeTab === "answer" && <DeepSearchChat isBottomVisible={isBottomVisible} bottomRef={bottomRef} />}
                    </div>
                </div>

                {/* Chat Input Area */}
                <div className="w-full sticky bottom-0 my-0 mx-auto pt-5 lg:pt-0 px-0 pb-2.5 bg-white z-[2]">
                    <div className="relative">
                        <div className="w-full">

                            <div className="chat-input-wrapper ch-2">
                                <div hidden={!isLearnMoreVisible}>
                                    <div className="flex items-center justify-between bg-[#cacfff33] p-[10px] rounded-t-[15px] rounded-b-[6px] text-[14px] mb-[8px]">
                                        <div className="flex items-center gap-2">
                                            <span>↪</span>
                                            <span className="line-clamp-2">{learMoreText}</span>
                                        </div>
                                        <button className="text-gray-600 hover:text-black cursor-pointer" onClick={() => dispatch(clearLearnMoreText())}>✕</button>
                                    </div>
                                </div>
                                <div className="chat-box">
                                    <textarea
                                        ref={textareaRef}
                                        disabled={isOngoing || showInstantLoader}
                                        className="message-input"
                                        placeholder="Message to Webmap..."
                                        rows={1}
                                        autoFocus
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        onKeyDown={(e) => {
                                            handleKeyDown(e)
                                        }}
                                    >
                                    </textarea>
                                </div>
                                <div className="input-actions flex items-center !justify-between mt-2">
                                    <div className="left-actions gap-2 flex items-center">
                                        <button
                                            className="action-icon setting"
                                            style={{ cursor: (isOngoing || !allowToNewConnection || showInstantLoader) ? "not-allowed" : "pointer" }}
                                            disabled={isOngoing || !allowToNewConnection || showInstantLoader}
                                            onClick={() => dispatch(openSettingsModal())}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17 17" fill="none" className="w-3 h-3 sm:w-4 sm:h-4 text-slate-600 group-hover:text-white"><path d="M8.49913 5.88801C7.05659 5.88801 5.88714 7.05743 5.88714 8.5C5.88714 9.94255 7.05659 11.112 8.49913 11.112C9.94167 11.112 11.1111 9.94255 11.1111 8.5C11.1111 7.05743 9.94167 5.88801 8.49913 5.88801ZM15.8304 6.63608L15.1232 7.21826C14.3165 7.88236 14.3165 9.11761 15.1232 9.78171L15.8304 10.3639C16.0811 10.5702 16.1458 10.9275 15.9835 11.2086L14.5871 13.6273C14.4247 13.9084 14.083 14.031 13.779 13.9171L12.9212 13.5958C11.9427 13.2292 10.873 13.8468 10.7012 14.8775L10.5506 15.781C10.4972 16.1012 10.2202 16.3359 9.89558 16.3359H7.10267C6.77808 16.3359 6.50103 16.1012 6.44767 15.781L6.29706 14.8775C6.1253 13.8468 5.05553 13.2292 4.07707 13.5958L3.2193 13.9171C2.91529 14.031 2.57353 13.9084 2.4112 13.6273L1.01478 11.2086C0.852483 10.9275 0.917196 10.5702 1.16781 10.3639L1.87504 9.78171C2.68171 9.11761 2.68171 7.88236 1.87504 7.21826L1.16781 6.63608C0.917196 6.42976 0.852483 6.07249 1.01478 5.79136L2.4112 3.37268C2.57353 3.09155 2.91529 2.96896 3.2193 3.08285L4.07707 3.40419C5.05553 3.77075 6.1253 3.15314 6.29706 2.12248L6.44767 1.21892C6.50103 0.898747 6.77808 0.664068 7.10267 0.664068H9.89558C10.2202 0.664068 10.4972 0.898747 10.5506 1.21892L10.7012 2.12248C10.873 3.15314 11.9427 3.77075 12.9212 3.40419L13.779 3.08285C14.083 2.96896 14.4247 3.09155 14.5871 3.37268L15.9835 5.79136C16.1458 6.07249 16.0811 6.42976 15.8304 6.63608Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                                        </button>
                                    </div>

                                    <div className="right-actions flex items-center gap-2">
                                        {canAccess(Resource.MULTI_MODEL) && (

                                            <SubDropdown
                                                btnClass="!rounded-full !p-2"
                                                selected={selectedModel?.model_name}
                                                menu={menuItems}
                                                onSelect={(obj) => {
                                                    dispatch(
                                                        setSelectedModel({
                                                            model_name: obj.value,
                                                            llm_client: obj.label,
                                                        })
                                                    );
                                                }}
                                            />
                                        )}
                                        <button
                                            disabled={isLearnMoreVisible ? false : message.trim() == "" && !isOngoing || isStopping}
                                            className="w-8 h-8 sm:w-9 sm:h-9 md:w-[38px] md:h-[38px] border border-solid border-[#CBD5E1] rounded-full md:rounded-3xl cursor-pointer flex items-center justify-center disabled:bg-gray-400 disabled:opacity-60  bg-[#6366f1] text-white gap-2 text-sm font-medium transition-all duration-200 ease-in-out hover:-translate-y-0.5"
                                            style={{
                                                cursor: isLearnMoreVisible ? "pointer"
                                                    : (message.trim() == "" && !isOngoing || isStopping)
                                                        ? "not-allowed" :
                                                        ""
                                            }}
                                            onClick={() => {
                                                if (isOngoing || showInstantLoader) {
                                                    stopConversation()

                                                } else {

                                                    if (allowToNewConnection) {
                                                        handleSend()
                                                    } else {
                                                        dispatch(openWarningModal(errorMessageModal));
                                                    }
                                                }
                                            }}>
                                            {(isOngoing || showInstantLoader) ?
                                                isStopping ? <LoaderIcon /> :
                                                    <FaStopCircle className="text-xl" />
                                                :
                                                <SendIcon />
                                            }
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* scroll bottom  */}
                        {(activeTab === "answer" && messageList.length > 1) && (
                            <div
                                ref={arrowRef}
                                className={`chat-floating-arrow 
                                            rounded-full p-1 border border-[rgba(194,194,194,0.2)] 
                                            shadow-[0_2px_5px_rgba(0,0,0,0.1)] cursor-pointer z-9 
                                            transition-all duration-300 ease-linear w-8 h-8 flex 
                                            justify-center items-center mx-auto absolute -top-[42px] 
                                            left-1/2 -translate-x-1/2 animate-bounce [animation-duration:1.5s]
                                            hover:[animation-play-state:paused] hover:scale-105
                                            ${isColor && !isBottomVisible ? "bg-[#5D5FEF] text-white" : "bg-white"}
                                `}
                                onClick={() => {
                                    setIsColor(false);
                                    isBottomVisible
                                        ? window.scrollTo({ top: 0, behavior: "smooth" })
                                        : bottomRef.current?.scrollIntoView({ behavior: "smooth" });
                                }}
                            >
                                {isBottomVisible ? (
                                    <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="text-2xl" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M348.3 216.4c-5 5.1-13.3 5.1-18.4.1L269 155.8v231.3c0 7.1-5.8 12.9-13 12.9s-13-5.8-13-12.9V155.8l-60.9 60.8c-5.1 5-13.3 4.9-18.4-.1-5-5.1-5-13.2.1-18.3l83-82.4c1.2-1.1 2.5-2 4.1-2.7 1.6-.7 3.3-1 5-1 3.4 0 6.6 1.3 9.1 3.7l83 82.4c5.2 4.9 5.3 13.1.3 18.2z"></path></svg>
                                    // <IoIosArrowRoundUp className="text-2xl" />

                                ) : (
                                    <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="text-2xl" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M348.3 295.6c-5-5.1-13.3-5.1-18.4-.1L269 356.2V124.9c0-7.1-5.8-12.9-13-12.9s-13 5.8-13 12.9v231.3l-60.9-60.8c-5.1-5-13.3-4.9-18.4.1-5 5.1-5 13.2.1 18.3l83 82.4c1.2 1.1 2.5 2 4.1 2.7 1.6.7 3.3 1 5 1 3.4 0 6.6-1.3 9.1-3.7l83-82.4c5.2-4.9 5.3-13.1.3-18.2z"></path></svg>
                                )}
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default React.memo(Result);