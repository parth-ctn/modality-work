import React, { useEffect, useMemo, useRef, type FC, type RefObject } from 'react';
import './DeepSearchChat.css';
import webMapLogo from '@assets/logos/webmap-logo.svg';
import api from '../../../../services/apiService';
import { chatSession, eventStrem } from '../../../../services/apiEndPoint';
import { selectFingerprint } from '../../../../store/selectors/selectFingerprint';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearChatSession, selectChatSession, setChatSession, setSocketStatus } from '../../../../store/slices/chatSessionSlice';
import AgentResponse from './AgentResponse';
import { BiConversation, BiError } from "react-icons/bi";
import { useMultiSocketSession } from '../../../../hooks/useMultiSocketSession';
import { useMultiSocket } from '../../../../context/MultiSocketContext';
import UserResponse from './UserResponse';
import { addRecentHistoryItem } from '../../../../store/slices/sidebarSlice';
import { setShowInstantLoader } from '../../../../store/slices/multiSocketSlice';
import { toast } from 'react-toastify';
import ChatAnimation from '../../../../component/Common/ChatAnimation/ChatAnimation';
import AnimationLoaderWithText from '../../../../component/Common/AnimationLoaderWithText/AnimationLoaderWithText';

interface DeepSearchChatProps {
    bottomRef: RefObject<HTMLDivElement>;
    isBottomVisible: boolean,
}

const DeepSearchChat: FC<DeepSearchChatProps> = React.memo(({ bottomRef, isBottomVisible }) => {
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const { messageList, chatSessionUUID, isFetchChatList } = useSelector(selectChatSession);
    const { visitorId } = useSelector(selectFingerprint);
    const { disconnectSocket } = useMultiSocket();

    const {
        isConnected,
        connectionStatus,
        messages,
        showInstantLoader,
        streamBuffer: streamMessage,
        currentStatus: SocketStatus,
        currentStatusMessage: SocketStatusMessage,
        sendSocketMessage,
    } = useMultiSocketSession(chatSessionUUID || "", {
        autoConnect: true,
        setAsActive: true,
    });

    // scroll Screen
    const scrollToBottom = () => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }

    const createSessionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (createSessionTimeoutRef.current) {
                clearTimeout(createSessionTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const id = setTimeout(() => {
            scrollToBottom();
        }, 1000);

        return () => clearTimeout(id);
    }, [messageList, chatSessionUUID]);

    const uniqueMessages = useMemo(() => {
        const map = new Map<string, any>();

        messageList.forEach((msg: any, index: number) => {
            const key =
                msg.session_history_uuid ??
                `${msg.created_at}_${msg.isTemporary ? 'temp' : index}`;

            map.set(key, msg);
        });

        return Array.from(map.values());
    }, [messageList]);

    // Update global SSE status when it changes
    useEffect(() => {
        dispatch(setSocketStatus(SocketStatus))
    }, [SocketStatus, dispatch])

    const isLastMessageFollowUp =
        uniqueMessages.length > 0 &&
        !!uniqueMessages[uniqueMessages.length - 1]?.follow_up_snippet;

    console.log("🚀 ~ uniqueMessages:", uniqueMessages)
    return (
        <>
            <div className="flex">
                <div className="flex flex-col h-full w-full my-0 mx-auto relative">
                    {/* chat-area */}
                    <div className="chat-area">
                        <ChatAnimation count={3} isLoading={!isFetchChatList} />

                        {uniqueMessages.map((ele: any, index: number) => {
                            const isLastMessage = index === uniqueMessages.length - 1;
                            const removeBottomStyle = isLastMessage && (SocketStatus === "Stream" || SocketStatus === "Info");

                            return (
                                <React.Fragment key={ele?.session_history_uuid || ""}>
                                    <div
                                        className={`
                    ${ele?.follow_up_snippet ? "bg-[#cacfff33] border-2 border-dotted border-[#5D5FEF] p-1.5 sm:p-[15px] my-[15px]" : ""}
                    ${removeBottomStyle
                                                ? "rounded-t-[20px] rounded-b-none border-b-0 mb-0"
                                                : "rounded-[20px]"
                                            }
                `}
                                    // className={ele?.follow_up_snippet ? "bg-[#cacfff33] border-2 border-dotted border-[#5D5FEF] rounded-[20px] p-[15px] my-[15px]" : ""}
                                    >
                                        {/* user-message */}
                                        <UserResponse ele={ele} index={index} />

                                        {/* agent-message */}
                                        {ele.md_response && (
                                            <AgentResponse ele={ele} />
                                        )}
                                    </div>
                                </React.Fragment>
                            )
                        })}


                        {SocketStatus == "Stream" && (<div
                            className={
                                isLastMessageFollowUp
                                    ? "rounded-b-[20px] p-[15px] border-2 border-dotted rounded-t-none border-t-0 border-[#5D5FEF] bg-[#cacfff33]"
                                    : ""
                            }
                        >
                            {/* agent-message */}
                            <AgentResponse ele={{
                                md_response: streamMessage
                            }} />
                        </div>

                        )}


                        {(SocketStatus == "Error") && (

                            <div className="message">
                                <div>
                                    <div className="message-body  w-full">
                                        <div className="w-full bg-red-100 border border-red-300 px-3 py-2 rounded-lg flex items-start gap-1.5">
                                            <BiError className="text-sm sm:text-lg text-red-500" />
                                            <p className="flex-1 text-red-400 text-xs sm:text-sm font-normal">{streamMessage}{SocketStatusMessage}</p>
                                        </div>
                                    </div>
                                </div >
                            </div >
                        )}

                        {((SocketStatus == "Info" || SocketStatus == "Update" && isConnected && connectionStatus == "connected" && !isFetchChatList) ||
                            showInstantLoader) && (

                                <div
                                    className={
                                        isLastMessageFollowUp
                                            ? "rounded-b-[20px] p-[15px] border-2 border-dotted rounded-t-none border-t-0 border-[#5D5FEF] bg-[#cacfff33]"
                                            : ""
                                    }
                                >
                                    <AnimationLoaderWithText
                                        className={isLastMessageFollowUp ? "bg-white" : ""}
                                        messages={
                                            (showInstantLoader || SocketStatus == "Update") ?
                                                `${SocketStatus == "Update" ?
                                                    "Preparing your answer"
                                                    : ""
                                                } `
                                                : SocketStatusMessage
                                        }
                                    />
                                </div>


                            )}

                        < div className="text-sm">
                            {connectionStatus === "reconnecting" && (
                                <AnimationLoaderWithText messages={"Connecting"} />
                            )}
                        </div>

                        <div ref={bottomRef} />
                    </div>
                </div >
            </div >
        </>
    )
})

export default React.memo(DeepSearchChat);