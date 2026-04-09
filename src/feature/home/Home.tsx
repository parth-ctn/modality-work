import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api from '../../services/apiService';
import logoSearchIt from "../../assets/logos/webmap-modality-primary.svg"
import logoSearchItMob from "../../assets/logos/modality-icon-white.svg"
import { IoIosSearch } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import { selectFingerprint } from '../../store/selectors/selectFingerprint';
import { useDispatch, useSelector } from 'react-redux';
import { chatSession, llmModelsList } from '../../services/apiEndPoint';
import { openSettingsModal, selectSettings } from '../../store/slices/settingsSlice';
import { selectAllSessions } from '../../store/slices/multiSocketSlice';
import { allowMultiple, errorMessageModal } from '../../utils/static_utils';
import { openWarningModal } from '../../store/slices/warningModalSlice';
import BackgroundCircles from '../../component/Common/background-circles/BackgroundCircles';
import SettingsIcon from '../../component/Icons/SettingsIcon';
import LoaderIcon from '../../component/Icons/LoaderIcon';
import SendIcon from '../../component/Icons/SendIcon';
import useCheckCredits from '../../hooks/useCheckCredits';
import Footer from '../../component/Common/footer/Footer';
import SubDropdown from '../../component/Element/SubDropdown';
import { selectRawModels, selectSelectedModel, setRawModels, setSelectedModel } from '../../store/slices/llmModelsSlice';
import { buildMenu } from '../../utils/llmModelConfig';
import { Resource } from '../../utils/permission';
import { usePermissions } from '../../hooks/usePermissions';

const Home: React.FC = () => {
    const maxWords = 300;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { visitorId } = useSelector(selectFingerprint);
    const activeSessionCount = useSelector(selectAllSessions);
    const settings = useSelector(selectSettings);
    const rawModels = useSelector(selectRawModels);
    const selectedModel = useSelector(selectSelectedModel);

    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [message, setMessage] = useState("")
    const allowToNewConnection = activeSessionCount.filter((s) => s.isConnected).length <= allowMultiple;

    const { checkCredits } = useCheckCredits();

    const menuItems = useMemo(() => buildMenu(rawModels), [rawModels]);
    const { canAccess } = usePermissions()

    const resizeTextarea = useCallback(() => {
        if (!textareaRef.current) return;
        const textarea = textareaRef.current;
        const maxHeight = 220;

        textarea.style.height = "auto";
        const newHeight = Math.min(textarea.scrollHeight, maxHeight);
        textarea.style.height = `${newHeight}px`;
        textarea.style.overflowY =
            textarea.scrollHeight > maxHeight ? "auto" : "hidden";
    }, []);

    useEffect(() => {
        resizeTextarea();
    }, [message, resizeTextarea]);

    useEffect(() => {
        window.addEventListener("resize", resizeTextarea);
        return () => window.removeEventListener("resize", resizeTextarea);
    }, [resizeTextarea]);

    const createNewChatSession = async () => {
        if (message.trim()) {
            if (!checkCredits()) return;

            setIsLoading(true)

            const payload = {
                first_question: message.trim(),
                visitor_id: visitorId,
            };

            try {
                const res = await api.post(chatSession, payload)
                if (res.status == 201) {
                    const { session_uuid } = res?.data
                    setMessage("");
                    navigate(`/chat/${session_uuid}`, { state: { firstMessage: payload.first_question } });
                }
            } catch (error) {
                console.error('Failed to create chat session:', error);
            } finally {
                setIsLoading(false)
            }
        }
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
    const handleKeyDown = (e: any) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (allowToNewConnection) {
                createNewChatSession();
            } else {
                dispatch(openWarningModal(errorMessageModal));
            }
        }

    };

    const handleSend = () => {
        if (allowToNewConnection) {
            createNewChatSession()
        } else {
            dispatch(openWarningModal(errorMessageModal));
        }
    }

    return (
        <>
            <div className='flex h-full'>
                <main className='flex-1 pt-0 [@media(min-width:640px)]:pt-5 pb-3 [@media(min-width:640px)]:pb-5 px-5 xsm:px-2.5 lg:px-6 bg-gradient-to-b from-[#353689] to-[#5D5FEF] w-full relative overflow-hidden flex flex-col justify-between'>
                    {/* Animated background circles */}
                    <BackgroundCircles />

                    <div className='flex justify-center items-center h-[calc(100vh-120px)] lg:h-[calc(100vh-136px)]'>
                        <div className='space-y-6 w-full xsm-w-auto'>
                            <img src={logoSearchIt} className='hidden xsm:flex max-w-[90%] sm:max-w-[400px] mx-auto' />
                            <img src={logoSearchItMob} className='xsm:hidden w-[188px] max-w-[90%] mx-auto' />

                            <div className="relative w-full md:w-[656px] max-w-[656px] mx-auto">
                                <div className="relative bg-white rounded-[20px] rounded-br-none shadow-md transition-all duration-300 ease-out group group-focus-within:outline-none group-focus-within:ring-6 group-focus-within:ring-[#8F91FF]/24 group-focus-within:animate-glow-enhanced">
                                    <IoIosSearch className='absolute top-[18px] left-4 text-gray-700/60 w-4' />
                                    <textarea
                                        ref={textareaRef}
                                        className="w-full placeholder:text-sm ps-10 min-h-[72px] pe-6 py-4 text-base sm:text-sm placeholder:text-zinc-900/50 placeholder:font-normal text-zinc-900 bg-white border-none resize-none focus:outline-none rounded-[20px]"
                                        placeholder="Type any question to search ..."
                                        rows={1}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        maxLength={maxWords}
                                        onKeyDown={handleKeyDown}
                                        autoFocus
                                    />

                                    {/* Word counter */}
                                    <div className="absolute -bottom-[22px] sm:-bottom-[25px] right-0 text-tiny sm:text-xs text-white bg-[#797ADF] py-1 px-3 rounded-b-xl shadow-md leading-[1.4]">
                                        {message.length} / {maxWords} Characters
                                    </div>

                                    <div className="w-full flex items-center justify-between gap-4 px-3.5 pb-3.5 -mt-1.5">
                                        <div className='flex gap-2'>
                                            <div className="grid place-items-center bg-white min-w-7 sm:min-w-9 w-7 sm:w-9 h-7 sm:h-9 border border-slate-300 rounded-full cursor-pointer" onClick={() => dispatch(openSettingsModal())}>
                                                <SettingsIcon className="w-3 h-3 sm:w-4 sm:h-4 text-slate-600" />
                                            </div>
                                        </div>
                                        <div className='flex gap-2'>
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
                                            <div
                                                className="bg-primary hover:bg-primary/95 hover:scale-105 transition duration-200 rounded-full cursor-pointer grid place-items-center min-w-7 sm:min-w-9 w-7 sm:w-9 h-7 sm:h-9"
                                                onClick={handleSend}
                                            >
                                                {isLoading ? <LoaderIcon /> : <SendIcon />}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Footer />
                </main>
            </div>
        </>
    );
};
export default React.memo(Home);
