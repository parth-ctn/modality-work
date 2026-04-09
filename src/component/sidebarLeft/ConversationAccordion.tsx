import React, { useState, useRef, useEffect } from "react";
import { IoIosArrowDown } from "react-icons/io";
import deleteIcon from "../../assets/delete.svg"
import { selectAllSessions } from "../../store/slices/multiSocketSlice";
import { useSelector } from "react-redux";
import { useMultiSocket } from "../../context/MultiSocketContext";

interface HistoryItem {
  session_uuid: string;
  title: string;
}

interface ConversationAccordionProps {
  chatHistory: any;
  chatSessionUUID: string;
  isRoot?: boolean;
  isCollapsed?: boolean;
  title?: string;
  search?: string;
  onNavigate: (item: HistoryItem) => void;
  onDelete: (sessionId: string) => void;
}

const ConversationAccordion: React.FC<ConversationAccordionProps> = ({
  chatHistory,
  chatSessionUUID,
  isRoot = false,
  isCollapsed = false,
  title = "History",
  search = "",
  onNavigate,
  onDelete,
}) => {
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const AllSessions = useSelector(selectAllSessions)
  const { disconnectSocket } = useMultiSocket();

  useEffect(() => {
    // Disconnect sessions that are:
    //  • not the current active session
    //  • currently connected (have an open socket)
    //  • not actively streaming / processing (isOngoing is false)
    // Guard: if chatSessionUUID is empty/null, skip entirely to avoid
    // disconnecting every session on initial mount before routing completes.
    if (!chatSessionUUID) return;

    const idleConnectedSessions = AllSessions.filter(
      (ele) =>
        ele.chatId !== chatSessionUUID &&
        ele.isConnected === true &&
        ele.isOngoing === false
    );

    idleConnectedSessions.forEach((ele) => {
      disconnectSocket(ele.chatId);
    });
  }, [AllSessions, chatSessionUUID, disconnectSocket])

  const handleMenuToggle = (index: number) => {
    setOpenMenuIndex(openMenuIndex === index ? null : index);
  };

  // ✅ Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div hidden={(chatHistory?.length == 0 && search !== "")} className={`w-full ${isCollapsed ? "hidden" : ""}`}>
      {/* Header */}
      <div
        className={`flex justify-between items-center cursor-pointer mt-2 border-b lg:border-none border-[rgba(228,228,228,1)] pb-3 ${!isCollapsed ? "px-4 sm:px-4" : ""}`}
        onClick={() => setIsHistoryOpen(!isHistoryOpen)}
      >
        <div className="flex items-center gap-x-2 lg:gap-x-0">
          <svg className="lg:hidden" width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clip-path="url(#clip0_9927_31766)">
              <path d="M14.4509 5.66807L9.71025 0.926822C9.12353 0.341815 8.32879 0.0133057 7.50025 0.0133057C6.67171 0.0133057 5.87698 0.341815 5.29025 0.926822L0.549627 5.66807C0.374893 5.84169 0.236358 6.04826 0.142053 6.27581C0.0477487 6.50337 -0.00044986 6.74738 0.00025169 6.9937V13.1293C0.00025169 13.6266 0.197796 14.1035 0.549426 14.4551C0.901057 14.8068 1.37797 15.0043 1.87525 15.0043H13.1253C13.6225 15.0043 14.0994 14.8068 14.4511 14.4551C14.8027 14.1035 15.0003 13.6266 15.0003 13.1293V6.9937C15.001 6.74738 14.9528 6.50337 14.8584 6.27581C14.7641 6.04826 14.6256 5.84169 14.4509 5.66807ZM9.37525 13.7543H5.62525V11.2956C5.62525 10.7983 5.8228 10.3214 6.17443 9.96975C6.52606 9.61812 7.00297 9.42057 7.50025 9.42057C7.99753 9.42057 8.47445 9.61812 8.82608 9.96975C9.17771 10.3214 9.37525 10.7983 9.37525 11.2956V13.7543ZM13.7503 13.1293C13.7503 13.2951 13.6844 13.4541 13.5672 13.5713C13.45 13.6885 13.291 13.7543 13.1253 13.7543H10.6253V11.2956C10.6253 10.4668 10.296 9.67191 9.70996 9.08586C9.12391 8.49981 8.32905 8.17057 7.50025 8.17057C6.67145 8.17057 5.87659 8.49981 5.29054 9.08586C4.70449 9.67191 4.37525 10.4668 4.37525 11.2956V13.7543H1.87525C1.70949 13.7543 1.55052 13.6885 1.43331 13.5713C1.3161 13.4541 1.25025 13.2951 1.25025 13.1293V6.9937C1.25083 6.82806 1.31662 6.66931 1.43338 6.55182L6.174 1.81245C6.52631 1.46178 7.00317 1.26491 7.50025 1.26491C7.99734 1.26491 8.47419 1.46178 8.8265 1.81245L13.5671 6.5537C13.6834 6.67073 13.7492 6.82871 13.7503 6.9937V13.1293Z" fill="#5D5FEF" />
            </g>
            <defs>
              <clipPath id="clip0_9927_31766">
                <rect width="15" height="15" fill="white" />
              </clipPath>
            </defs>
          </svg>
          <span className={`text-sm sm:text-[15px] ${isRoot ? "text-primary font-semibold" : "text-primary font-medium"}`}>
            {title}
          </span>
        </div>
        <div className="flex items-center gap-x-2 lg:gap-x-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs sm:text-sm font-medium ${isRoot ? "text-slate-600" : "text-primary"
                }`}
            >
              {chatHistory?.length || chatHistory?.length || 0}{" "}
              Total
            </span>
            <IoIosArrowDown
              className={`text-base transition-all duration-200 ease-in-out ${isHistoryOpen ? "-rotate-180" : "rotate-0"
                } ${isRoot ? "text-slate-600" : "text-primary"}`}
            />
          </div>
          {/* hide this plus icon for now */}
          {/* <span className="grid lg:hidden place-items-center min-w-6 w-6 h-6 rounded-md cursor-pointer bg-[rgba(239,238,255,0.63)] border border-primary/50">
            <svg width="10" height="10" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g clip-path="url(#clip0_9927_31770)">
                <path d="M7.94121 3.42857H5.57143V1.05879C5.57143 0.476571 5.08243 0 4.5 0C3.91757 0 3.42857 0.476571 3.42857 1.05879V3.42857H1.05879C0.476571 3.42857 0 3.91757 0 4.5C0 5.08243 0.476571 5.57143 1.05879 5.57143H3.42857V7.94121C3.42857 8.52343 3.91757 9 4.5 9C5.08243 9 5.57143 8.52343 5.57143 7.94121V5.57143H7.94121C8.52343 5.57143 9 5.08243 9 4.5C9 3.91757 8.52343 3.42857 7.94121 3.42857Z" fill="#5D5FEF" />
              </g>
              <defs>
                <clipPath id="clip0_9927_31770">
                  <rect width="9" height="9" fill="white" />
                </clipPath>
              </defs>
            </svg>
          </span> */}
        </div>
      </div>

      {/* Body */}
      <div
        className={`pt-2 lg:pt-0 no-scrollbar transition-all duration-300 ${isCollapsed ? "hidden" : ""} ${isHistoryOpen
          ? "max-h-[calc(100vh-220px)] lg:max-h-[calc(100vh-250px)] overflow-auto min-h-[50px]"
          : "overflow-hidden max-h-0"
          }`}
      >
        <ul className="h-full min-h-fit lg:mb-2 lg:pb-3">
          {chatHistory?.map((item: any, index: number) => (
            <li key={index} className="px-3 lg:px-0" >
              <div className={`history-item border border-zinc-300 rounded-[10px] lg:border-0 lg:rounded-none py-3 pl-3 pr-3 lg:pl-4 lg:pr-2 lg:py-2 cursor-pointer text-sm font-medium relative flex flex-col lg:flex-row justify-between mb-2.5 lg:mb-1 
                  ${isRoot ? 'text-slate-800 hover:bg-white hover:border-primary hover:text-primary' : 'text-[#1e293b] hover:bg-white/60'} 
                  items-center group ${chatSessionUUID == item.session_uuid && !isRoot && 'bg-white lg:border-r-[3px] lg:border-primary'}`}
                onClick={() => {
                  if (chatSessionUUID !== item.session_uuid) onNavigate(item);
                }}
              >
                <div className="w-full hidden lg:flex justify-between items-center">
                  <span
                    className="text-inherit group-hover:text-inherit text-sm font-inherit truncate w-11/12"
                    title={item.title}
                  >
                    {item.title}
                  </span>
                  <span>
                    {AllSessions.find((ele) => ele.chatId == item.session_uuid && ele.chatId !== chatSessionUUID)?.isOngoing && (
                      <>
                        <div className="animate-spin">
                          <svg width="18px" height="18px" viewBox="0 0 15 15" xmlns="http:www.w3.org/2000/svg">
                            <path d="M8 1V0.5H7V1H8ZM7 4.5V5H8V4.5H7ZM8 10.5V10H7V10.5H8ZM7 14V14.5H8V14H7ZM4.5 7.99548H5V6.99548H4.5V7.99548ZM1 6.99548H0.5V7.99548H1V6.99548ZM13.9994 8L14.4994 8.00064L14.5006 7.00065L14.0006 7L13.9994 8ZM10.5006 6.99548L10.0006 6.99484L9.99936 7.99484L10.4994 7.99548L10.5006 6.99548ZM7 1V4.5H8V1H7ZM7 10.5V14H8V10.5H7ZM4.5 6.99548H1V7.99548H4.5V6.99548ZM14.0006 7L10.5006 6.99548L10.4994 7.99548L13.9994 8L14.0006 7ZM2.14645 2.85355L5.14645 5.85355L5.85355 5.14645L2.85355 2.14645L2.14645 2.85355ZM12.1464 2.14645L9.14645 5.14645L9.85355 5.85355L12.8536 2.85355L12.1464 2.14645ZM2.85355 12.8536L5.85355 9.85355L5.14645 9.14645L2.14645 12.1464L2.85355 12.8536ZM9.14645 9.85355L12.1464 12.8536L12.8536 12.1464L9.85355 9.14645L9.14645 9.85355Z" fill="#5D5FEF" />
                          </svg>
                        </div>
                      </>
                    )}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMenuToggle(index);
                    }}
                    className="cursor-pointer text-inherit hover:text-inherit"
                  >
                    <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 16 16" className="cursor-pointer text-inherit hover:text-inherit" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0"></path></svg>
                    {/* <BsThreeDotsVertical className="cursor-pointer text-inherit hover:text-inherit" /> */}
                  </button>
                </div>

                <div className="flex gap-x-3 justify-between items-start mb-3 w-full lg:hidden">
                  <h6 className="text-[13px] text-black font-medium leading-snug line-clamp-2">{item.title}</h6>
                  <span>
                    {AllSessions.find((ele) => ele.chatId == item.session_uuid && ele.chatId !== chatSessionUUID)?.isOngoing && (
                      <>
                        <div className="animate-spin">
                          <svg width="18px" height="18px" viewBox="0 0 15 15" xmlns="http:www.w3.org/2000/svg">
                            <path d="M8 1V0.5H7V1H8ZM7 4.5V5H8V4.5H7ZM8 10.5V10H7V10.5H8ZM7 14V14.5H8V14H7ZM4.5 7.99548H5V6.99548H4.5V7.99548ZM1 6.99548H0.5V7.99548H1V6.99548ZM13.9994 8L14.4994 8.00064L14.5006 7.00065L14.0006 7L13.9994 8ZM10.5006 6.99548L10.0006 6.99484L9.99936 7.99484L10.4994 7.99548L10.5006 6.99548ZM7 1V4.5H8V1H7ZM7 10.5V14H8V10.5H7ZM4.5 6.99548H1V7.99548H4.5V6.99548ZM14.0006 7L10.5006 6.99548L10.4994 7.99548L13.9994 8L14.0006 7ZM2.14645 2.85355L5.14645 5.85355L5.85355 5.14645L2.85355 2.14645L2.14645 2.85355ZM12.1464 2.14645L9.14645 5.14645L9.85355 5.85355L12.8536 2.85355L12.1464 2.14645ZM2.85355 12.8536L5.85355 9.85355L5.14645 9.14645L2.14645 12.1464L2.85355 12.8536ZM9.14645 9.85355L12.1464 12.8536L12.8536 12.1464L9.85355 9.14645L9.14645 9.85355Z" fill="#5D5FEF" />
                          </svg>
                        </div>
                      </>
                    )}
                  </span>
                  <button className="cursor-pointer py-0.5 px-1 h-auto mt-0" onClick={(e) => { e.stopPropagation(); handleMenuToggle(index); }}>
                    <svg width="3" height="12" viewBox="0 0 3 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M2.98792 1.48571C2.99079 0.660464 2.34285 0.00800855 1.51761 0.0051375C0.692363 0.00226645 0.0399069 0.650198 0.0370359 1.47544C0.0341648 2.30069 0.682097 2.95315 1.50734 2.95602C2.33259 2.95889 2.98513 2.28595 2.98792 1.48571Z" fill="#5D5FEF" />
                      <path d="M2.97131 5.8839C2.97418 5.05866 2.32625 4.4062 1.50101 4.40333C0.675761 4.40046 0.0233054 5.04839 0.0204343 5.87364C0.0175633 6.69888 0.665495 7.35134 1.49074 7.35421C2.31599 7.35708 2.96844 6.70915 2.97131 5.8839Z" fill="#5D5FEF" />
                      <path d="M2.95764 10.2915C2.96051 9.46625 2.31258 8.81379 1.48734 8.81092C0.662089 8.80805 0.00963348 9.45598 0.00676243 10.2812C0.00389138 11.1065 0.651823 11.7589 1.47707 11.7618C2.30231 11.7647 2.95477 11.1167 2.95764 10.2915Z" fill="#5D5FEF" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center gap-x-3 justify-between w-full lg:hidden">
                  {/* message-icon */}
                  <div className="grid place-items-center cursor-pointer bg-[#cacfff]/50 min-w-6 w-6 h-6 rounded-md">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 0.5H3C1.6215 0.5 0.5 1.6215 0.5 3V7C0.5 8.207 1.3605 9.217 2.5 9.4495V11C2.5 11.1845 2.6015 11.354 2.764 11.441C2.838 11.4805 2.919 11.5 3 11.5C3.097 11.5 3.1935 11.4715 3.2775 11.416L6.1515 9.5H9C10.3785 9.5 11.5 8.3785 11.5 7V3C11.5 1.6215 10.3785 0.5 9 0.5ZM5.7225 8.584L3.5 10.0655V9C3.5 8.724 3.276 8.5 3 8.5C2.173 8.5 1.5 7.827 1.5 7V3C1.5 2.173 2.173 1.5 3 1.5H9C9.827 1.5 10.5 2.173 10.5 3V7C10.5 7.827 9.827 8.5 9 8.5H6C5.965 8.4995 5.915 8.503 5.858 8.52C5.798 8.5375 5.7525 8.5635 5.7225 8.584Z" fill="#5D5FEF" />
                      <path d="M9 3.5H3C2.724 3.5 2.5 3.724 2.5 4C2.5 4.276 2.724 4.5 3 4.5H9C9.276 4.5 9.5 4.276 9.5 4C9.5 3.724 9.276 3.5 9 3.5Z" fill="#5D5FEF" />
                      <path d="M8 5.5H4C3.724 5.5 3.5 5.724 3.5 6C3.5 6.276 3.724 6.5 4 6.5H8C8.276 6.5 8.5 6.276 8.5 6C8.5 5.724 8.276 5.5 8 5.5Z" fill="#5D5FEF" />
                    </svg>
                  </div>
                  {/* last used time */}
                  <div className="flex items-center gap-x-1">
                    <span className="leading-none">
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <g clip-path="url(#clip0_9955_32251)">
                          <path d="M8.81565 7.64769L7.00309 6.28827V3.51912C7.00309 3.24069 6.77802 3.01562 6.49959 3.01562C6.22116 3.01562 5.99609 3.24069 5.99609 3.51912V6.54005C5.99609 6.69864 6.07062 6.84819 6.19749 6.94284L8.21143 8.45331C8.30204 8.52128 8.4078 8.55401 8.51302 8.55401C8.66658 8.55401 8.81763 8.48502 8.91632 8.3521C9.08352 8.13003 9.0382 7.81435 8.81565 7.64769Z" fill="#676767" />
                          <path d="M6.5 0C2.91568 0 0 2.91568 0 6.5C0 10.0843 2.91568 13 6.5 13C10.0843 13 13 10.0843 13 6.5C13 2.91568 10.0843 0 6.5 0ZM6.5 11.993C3.47153 11.993 1.00697 9.52847 1.00697 6.5C1.00697 3.47153 3.47153 1.00697 6.5 1.00697C9.52897 1.00697 11.993 3.47153 11.993 6.5C11.993 9.52847 9.52847 11.993 6.5 11.993Z" fill="#676767" />
                        </g>
                        <defs>
                          <clipPath id="clip0_9955_32251">
                            <rect width="13" height="13" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                    </span>
                    <span className="text-[11px] text-[#676767] font-normal">{item.created_at}</span>
                  </div>
                </div>

                {openMenuIndex === index && (
                  <div
                    ref={menuRef}
                    className="absolute border-1 border-gray-300 right-0 top-0 bg-white overflow-hidden rounded-lg shadow-lg z-10 w-28"
                  >
                    <button
                      className="flex items-center w-full text-left px-2 gap-1  py-2 rounded-1 text-sm text-black-600 hover:bg-gray-50 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.session_uuid);
                        setOpenMenuIndex(null);
                      }}
                    >
                      <img src={deleteIcon} width={'15px'} alt="" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}

          {!chatHistory?.length && (
            <li
              className={`mx-4 px-3 py-2.5 text-center text-xs sm:text-sm bg-[#5d5fef1a] rounded-md font-normal leading-normal ${isRoot ? "text-[#606060]" : "text-zinc-100"
                }`}
            >
              {search.trim()
                ? "No conversations match your search"
                : "No recent conversations yet"}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};
export default React.memo(ConversationAccordion);