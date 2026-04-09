import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../../store/store";
import {
  updateField,
  closeSettingsModal,
  resetPromptSettings,
} from "../../../../store/slices/settingsSlice";
import { IoMdClose } from "react-icons/io";
import api from "../../../../services/apiService";
import { sessionConfig } from "../../../../services/apiEndPoint";
import { selectFingerprint } from "../../../../store/selectors/selectFingerprint";
import { selectChatSession } from "../../../../store/slices/chatSessionSlice";
import { FiCheck } from "react-icons/fi";
import LoaderIcon from "../../../../component/Icons/LoaderIcon";

const SettingModal: React.FC = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.settings.isOpen);
  const settings = useSelector((state: RootState) => state.settings);

  const { visitorId } = useSelector(selectFingerprint);
  const { chatSessionUUID } = useSelector(selectChatSession);

  const [isLoading, setIsLoading] = useState(false);
  const [isInitial, setIsInitial] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchSessionConfig();
    }
  }, [isOpen, chatSessionUUID]);

  const fetchSessionConfig = async () => {
    setIsInitial(true);

    const params = {
      visitor_id: visitorId,
    };

    const Id = chatSessionUUID == null ? "new_chat" : chatSessionUUID;

    try {
      const res = await api.get(`${sessionConfig}${Id}/`, params);

      if (res.status === 200) {
        const {
          user_prompt = "",
          history_memory_on = true,
          history_memory_save = true,
        } = res.data;

        dispatch(updateField({ key: "user_prompt", value: user_prompt }));
        dispatch(
          updateField({
            key: "history_memory_on",
            value: history_memory_on,
          })
        );
        dispatch(
          updateField({
            key: "history_memory_save",
            value: history_memory_save,
          })
        );
      }
    } catch (error) {
      console.error("Failed to fetch session config", error);
    } finally {
      setIsInitial(false);
    }
  };

  const changeSetting = async () => {
    setIsLoading(true);

    const Id = chatSessionUUID == null ? "new_chat" : chatSessionUUID;

    const payload = {
      chat_session_uuid: Id,
      visitor_id: visitorId,
      user_prompt: settings.user_prompt,
      history_memory_on: settings.history_memory_on,
      history_memory_save: settings.history_memory_save,
    };

    try {
      await api.post(sessionConfig, payload);
      dispatch(closeSettingsModal());
    } catch (error) {
      console.error("Failed to save settings", error);
    } finally {
      setIsLoading(false);
    }
  };

  const restSetting = () => {
    dispatch(resetPromptSettings());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/55 backdrop-blur-[6px] p-4 font-sans">
      <div className="relative flex w-full max-w-[760px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">

        {isInitial ? (
          <div className="w-full flex flex-col items-center h-[400px] justify-center gap-6 py-10">
            <div className="h-10 w-10 border-4 border-gray-200 border-t-[#6567F0] rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-3 pb-3">
              <h2
                className="text-[21px] font-semibold leading-none text-black"
                style={{ fontFamily: '"Poppins", sans-serif' }}
              >
                Personalize Prompt
              </h2>
              <button
                onClick={() => dispatch(closeSettingsModal())}
                className="flex h-[32px] w-[32px] items-center justify-center rounded-md bg-[#EEF0FF] text-[#6567F0] transition-colors hover:bg-[#E2E4FF]"
              >
                <IoMdClose size={18} />
              </button>
            </div>

            {/* Body content */}
            <div className="px-4 pb-4">

              {/* Information Banner */}
              <div className="bg-[#CACFFF] rounded-lg p-3.5 mb-5 flex gap-3.5 items-start">
                <div className="min-w-[18px] w-[18px] h-[18px] rounded-full bg-[#6567F0] text-white flex items-center justify-center text-[12px] font-bold mt-[2px]">
                  !
                </div>
                <p
                  className="text-[13.5px] leading-snug text-gray-800 font-[20px]"
                  style={{ fontFamily: '"Poppins", sans-serif' }}
                >
                  Configure a custom prompt for current chat session. If left blank, the default system prompt will be used to guide the assistant's responses.
                </p>
              </div>

              {/* Textarea */}
              <div>
                <label className="block text-[14px] font-medium text-black mb-2.5">
                  Prompt
                </label>
                <textarea
                  rows={8}
                  placeholder="Enter Prompt"
                  value={settings.user_prompt || ""}
                  onChange={(e) =>
                    dispatch(
                      updateField({
                        key: "user_prompt",
                        value: e.target.value,
                      })
                    )
                  }
                  className="w-full h-40 p-2 rounded-lg border border-gray-200 text-gray-800 placeholder:text-dark outline-none transition-colors"
                  style={{ fontFamily: '"Poppins", sans-serif' }}
                />
              </div>

              {/* Checkboxes */}
              <div className="space-y-3.5 mb-4">
                <label className="flex items-center gap-3 cursor-pointer group w-max">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={settings.history_memory_on}
                      onChange={(e) =>
                        dispatch(
                          updateField({
                            key: "history_memory_on",
                            value: e.target.checked,
                          })
                        )
                      }
                      className="peer appearance-none w-[18px] h-[18px] border-2 border-gray-300 rounded-[4px] checked:bg-[#6567F0] checked:border-[#6567F0] transition-all cursor-pointer bg-white"
                    />
                    <FiCheck
                      className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none"
                      size={13}
                      strokeWidth={3}
                    />
                  </div>
                  <span className="text-[14.5px] text-gray-800 font-medium">
                    History Memory On
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group w-max">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={settings.history_memory_save}
                      onChange={(e) =>
                        dispatch(
                          updateField({
                            key: "history_memory_save",
                            value: e.target.checked,
                          })
                        )
                      }
                      className="peer appearance-none w-[18px] h-[18px] border-2 border-gray-300 rounded-[4px] checked:bg-[#6567F0] checked:border-[#6567F0] transition-all cursor-pointer bg-white"
                    />
                    <FiCheck
                      className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none"
                      size={13}
                      strokeWidth={3}
                    />
                  </div>
                  <span className="text-[14.5px] text-gray-800 font-medium">
                    History Memory Save
                  </span>
                </label>
              </div>

              {/* Action Buttons */}
              <div
                className="flex justify-between items-center"
                style={{ fontFamily: '"Poppins", sans-serif' }}
              >
                <button
                  onClick={restSetting}
                  className="px-6 py-[10px] rounded-lg bg-[#EEF0FF] text-[#6567F0] text-[13.5px] font-bold hover:bg-[#E2E4FF] transition-colors"
                >
                  Reset
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={() => dispatch(closeSettingsModal())}
                    className="px-6 py-[10px] rounded-lg bg-[#EEF0FF] text-[#6567F0] text-[13.5px] font-bold hover:bg-[#E2E4FF] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={changeSetting}
                    disabled={isLoading}
                    className="px-8 py-[10px] rounded-lg bg-[#6567F0] text-white text-[13.5px] font-bold hover:opacity-90 transition-opacity flex items-center justify-center min-w-[85px] disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <LoaderIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      "Save"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SettingModal;