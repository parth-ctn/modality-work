import React, { type FC, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { UserResponseProps } from '../../../../lib/types/UserResponse';
import { addMessage, selectChatSession } from '../../../../store/slices/chatSessionSlice';
import { setShowInstantLoader } from '../../../../store/slices/multiSocketSlice';
import { eventStrem } from '../../../../services/apiEndPoint';
import { selectFingerprint } from '../../../../store/selectors/selectFingerprint';
import api from '../../../../services/apiService';
import { formatDateTime } from '../../../../services/formatDate';
import { setHeaderZIndex } from '../../../../store/slices/headerZIndexSlice';
import Modal from '../../../../component/Common/modals';
import { MathText } from '../../../../utils/helper';
import { selectLearnMore } from '../../../../store/selectors/selectLearnMore';

const UserResponse: FC<UserResponseProps> = ({ ele, index }) => {
    const dispatch = useDispatch();
    const { messageList, chatSessionUUID } = useSelector(selectChatSession);
    const { visitorId } = useSelector(selectFingerprint);
    const { text, visible, referenceUuid } = useSelector(selectLearnMore)


    const [value, setValue] = useState(ele.question);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(false)

    const handleSave = async () => {
        setError(false)
        if (!value.trim() || isSaving) {
            setError(true)
            return
        };

        setIsSaving(true);

        if (chatSessionUUID) {
            dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: true }));
        }

        try {
            const payload = {
                type: 'chat',
                query: value.trim(),
                ...(referenceUuid && text && {
                    follow_up_snippet: text,
                    follow_up_reference_uuid: referenceUuid
                })
            };

            await api.post(
                `${eventStrem}${chatSessionUUID}/?visitor_id=${visitorId}`,
                payload
            );

            let newList = [];

            const hasTemporary = messageList.some((m) => m.isTemporary);

            if (hasTemporary) {
                // remove temporary messages
                newList = messageList.filter((m) => !m.isTemporary);
            } else {
                // remove last message
                newList = messageList.slice(0, -1);
            }

            dispatch(
                addMessage([
                    ...newList,
                    {
                        isTemporary: true,
                        question: value.trim(),
                        created_at: formatDateTime(new Date().toISOString()),
                        ...(referenceUuid && text && {
                            follow_up_snippet: text,
                            follow_up_reference_uuid: referenceUuid
                        })
                    },
                ])
            );

        } catch (err) {
            console.error(err);
        } finally {
            setIsSaving(false);
            setIsEditModalOpen(false);
            dispatch(setHeaderZIndex(false));

            if (chatSessionUUID) {
                dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: false }));
            }
        }
    };

    const scrollToElement = (id: string, text: string) => {
        const element = document.getElementById(id.replaceAll("-", ""));
        if (!element) return;

        const headerOffset = 190;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - headerOffset;

        window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
        });

        // Wait for scroll to finish (~600ms), then apply highlight
        setTimeout(() => {
            const originalHTML = element.innerHTML;

            const highlighted = originalHTML.replace(
                text,
                `<span class="temp-highlight">${text}</span>`
            );

            element.innerHTML = highlighted;

            // Remove highlight after 5s
            setTimeout(() => {
                element.innerHTML = originalHTML;
            }, 5000);
        }, 600); // delay before highlight starts
    };

    return (
        <>

            <div hidden={!ele.follow_up_snippet} className="flex items-center gap-2 cursor-pointer  hover:!bg-[#5d5fef2d]  rounded-lg p-1 mb-2 " onClick={() => scrollToElement(
                ele.follow_up_reference_uuid,
                ele.follow_up_snippet
            )}>
                <span>↪</span>
                <span className="line-clamp-2 text-sm font-medium mb-2">{ele.follow_up_snippet}</span>
            </div>

            <div className={`message user-message flex !w-full justify-start ${ele.question == "" ? "!mb-0" :""}`} >

                <div className="message-content user-content">
                    <div hidden={ele.question == ""} className="message-body w-full" style={{
                        background: ele.follow_up_snippet ? "#5d5fef" : "",
                        color: ele.follow_up_snippet ? "white" : ""
                    }}>
                        <p className="message-desc">
                            <MathText text={ele.question} />
                        </p>

                    </div>

                    <div className="flex gap-2 justify-end items-center mt-1">
                        <span hidden={ele.question == ""} className="font-semibold text-xs text-black">You</span>
                        <span hidden={ele.question == ""} className="text-xs font-normal text-zinc-600">
                            {ele.created_at}
                        </span>

                        {/* ✏️ Edit Icon */}
                        <span
                            hidden={!ele.isEdit}
                            className="cursor-pointer"
                            onClick={() => {
                                dispatch(setHeaderZIndex(true));
                                setIsEditModalOpen(true);
                            }}
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M20.9888 4.28491L19.6405 2.93089C18.4045 1.6897 16.4944 1.6897 15.2584 2.93089L13.0112 5.30042L18.7416 11.055L21.1011 8.68547C21.6629 8.1213 22 7.33145 22 6.54161C22 5.75176 21.5506 4.84908 20.9888 4.28491Z"
                                    fill="#030D45"
                                />
                                <path
                                    d="M16.2697 10.9422L11.7753 6.42877L2.89888 15.3427C2.33708 15.9069 2 16.6968 2 17.5994V21.0973C2 21.5487 2.33708 22 2.89888 22H6.49438C7.2809 22 8.06742 21.6615 8.74157 21.0973L17.618 12.1834L16.2697 10.9422Z"
                                    fill="#030D45"
                                />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>

            {/* 🧩 Edit Modal */}
            <Modal
                className='p-2'
                title="Edit Question"
                isOpen={isEditModalOpen}
                onClose={() => {
                    if (!isSaving) {
                        setIsEditModalOpen(false);
                        dispatch(setHeaderZIndex(false));
                        setError(false)
                    }
                }}
            >
                <div className="flex flex-col gap-3 p-2">
                    <textarea
                        rows={6}
                        className="w-full chat-input-wrapper ch-2 rounded px-3 py-2 text-sm focus:outline-none"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        disabled={isSaving}
                        autoFocus
                    />
                    {error && (
                        <>
                            <p className='text-red-600'>
                                message is required
                            </p>
                        </>
                    )}
                    <div className="flex justify-end gap-2">
                        <button
                            disabled={isSaving}
                            className="rounded-lg bg-red-600 text-white fw-medium px-3 py-2  flex items-center gap-1 disabled:opacity-50"
                            onClick={() => {
                                setIsEditModalOpen(false);
                                dispatch(setHeaderZIndex(false));
                            }}
                        >
                            Cancel
                        </button>

                        <button
                            disabled={isSaving}
                            className={`rounded-lg text-white fw-medium px-3 py-2  flex items-center gap-1  
                                ${isSaving ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary cursor-pointer'}`}
                            onClick={handleSave}
                        >
                            {isSaving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default React.memo(UserResponse);
