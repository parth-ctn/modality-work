import React, { useEffect, useRef, useState } from "react";
import './sidebarLeft.css';
import { IoMdClose } from "react-icons/io";
import { IoCloseOutline } from "react-icons/io5";
import PrimaryLogo from "../../assets/logos/modality-primary-logo.svg";
import searchItHalfLogo from '../../assets/logos/searchit-half-logo.svg';
import searchIcon from '../../assets/search.svg';
import deleteModalIcon from '../../assets/modal-icons/delete-modal.svg';
import { toast } from "react-toastify";
import { selectFingerprint } from "../../store/selectors/selectFingerprint";
import { useDispatch, useSelector } from "react-redux";
import { chatSession, sessionConfig } from "../../services/apiEndPoint";
import api from "../../services/apiService";
import Modal from "../Common/modals";
import { useNavigate } from "react-router-dom";
import { clearChatSession, selectChatSession, setChatSession } from "../../store/slices/chatSessionSlice";
import { selectHeaderZIndex } from "../../store/slices/headerZIndexSlice";
import { addRecentHistoryItem, selectSidebar, selectSidebarData, setSidebar, setSidebarData } from "../../store/slices/sidebarSlice";
import ConversationAccordion from "./ConversationAccordion";
import { BASE_URL } from "../../services/apiEnv";
import { selectAllSessions } from "../../store/slices/multiSocketSlice";
import { updateField } from "../../store/slices/settingsSlice";
import { clearLearnMoreText } from "../../store/slices/learnMoreSlice";

const SidebarLeft: React.FC = () => {
    const isRoot = window.location.pathname === BASE_URL;
    const navigate = useNavigate()
    const dispatch = useDispatch();

    const { older_history, recent_history } = useSelector(selectSidebarData);
    const isCollapsed = useSelector(selectSidebar);
    const { visitorId } = useSelector(selectFingerprint);
    const { chatSessionUUID } = useSelector(selectChatSession);
    const isActive = useSelector(selectHeaderZIndex);

    const [isLoading, setIsLoading] = useState(false)
    const [deleteSessionId, setDeleteSessionId] = useState<string>("")
    const [isDeleteModal, setIsDeleteModal] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [search, setSearch] = useState("")
    const [searchFocus, setSearchFocus] = useState(false)
    const AllSessions = useSelector(selectAllSessions)


    const lastFetchedHistoryRef = useRef<{ older_history: any[]; recent_history: any[] }>({
        older_history: [],
        recent_history: []
    });

    // fetch chat history
    useEffect(() => {
        const anyRunningProcess = AllSessions.some(ele => ele.isOngoing);

        if (visitorId && !anyRunningProcess) {
            fetchChatSession()
        }
    }, [visitorId])

    // when on root page then close side bar 
    useEffect(() => {
        if (isRoot) {
            dispatch(setSidebar(isRoot))
        }
    }, [])

    // history api
    const fetchChatSession = async () => {
        setIsLoading(true)

        const query = {
            visitor_id: visitorId,
            search
        }
        try {

            const res = await api.get(chatSession, query)

            if (res.status === 200) {
                const sessions = Array.isArray(res.data) ? res.data : []
                const recent_history = sessions
                const older_history: any[] = []

                dispatch(
                    setSidebarData({
                        older_history,
                        recent_history
                    })
                );
                if (chatSessionUUID && localStorage.getItem("title")) {
                    dispatch(
                        addRecentHistoryItem({
                            session_uuid: chatSessionUUID || "",
                            title: localStorage.getItem("title") || ""
                        })
                    )
                    localStorage.removeItem("title")
                }
                lastFetchedHistoryRef.current = { older_history, recent_history };

            }
        } catch (error) {
            console.error("fetchChatSession error:", error);
        } finally {
            setIsLoading(false)
        }

    }

    // delete chat history api
    const deleteChatSession = async (id: string) => {
        setIsDeleting(true)
        try {
            const res = await api.delete(`${chatSession}${id}/`)
            if (res.status == 200) {
                setIsDeleteModal(false)
                fetchChatSession()
                toast.success("Chat history deleted")
            }
        } finally {
            setIsDeleting(false)
            if (chatSessionUUID == id) {
                dispatch(clearChatSession())
                window.location.href = BASE_URL
            }
        }
    }

    // navigation while click on chat
    const handleNavigate = (ele: any) => {
        const anyRunningProcess = AllSessions.some(ele => ele.isOngoing);


        if (window.innerWidth < 991) {
            dispatch(setSidebar(!isCollapsed))
        }

        // fetch new Data while no any process and data add by user then fetch and update sidebar data
        if (!anyRunningProcess && isHistoryChanged(older_history, recent_history)) {
            fetchChatSession()
        }
        dispatch(clearLearnMoreText())
        dispatch(clearChatSession())
        dispatch(setChatSession({ chatSessionUUID: ele.session_uuid, title: ele?.first_question || ele?.title }))
        navigate(`/chat/${ele.session_uuid}`)
    }

    // new chat navigation
    const handleNewChat = () => {
        dispatch(clearChatSession())
        navigate(BASE_URL)
    }


    const handleSearch = () => {
        dispatch(setSidebar(!isCollapsed))
        setSearchFocus(true)
    }

    const isHistoryChanged = (olderData: any[], recentData: any[]) => {
        const prev = lastFetchedHistoryRef.current;

        // 1️⃣ Fast check: length changed
        if (
            prev.older_history.length !== olderData.length ||
            prev.recent_history.length !== recentData.length
        ) {
            return true;
        }

        // 2️⃣ Deep compare: check actual content
        const prevString = JSON.stringify(prev);
        const newString = JSON.stringify({
            older_history: olderData,
            recent_history: recentData
        });

        return prevString !== newString;
    };

    return (
        <>
            {/* 480px and above screen devices */}
            <div className={`agent-sidebar-tab ${isActive && "!z-[2]"} ${isCollapsed ? "collapsed" : "collapseds"} ${isRoot && 'landing'} ${isRoot && !isCollapsed && 'border-r border-neutral-300'}`} >

                <div className="sidebar-header flex items-center gap-x-3 cursor-pointer">

                    <a href={BASE_URL}>
                        <img src={`${isRoot ? searchItHalfLogo : searchItHalfLogo}`} className="max-w-[34px] sm:max-w-11 w-[34px] sm:w-11 h-[34px] sm:h-11 cursor-pointer" alt="Web Scrapper" />
                    </a>

                    <a href={BASE_URL}>
                        <img src={`${isRoot ? PrimaryLogo : PrimaryLogo}`} className={`w-[116px] sm:w-[123px] cursor-pointer mb-2.5 sm:mb-[6px] ${isCollapsed && 'hidden'}`} alt="Web Scrapper" />
                    </a>
                </div>

                {/* <!-- sidebar-menu --> */}
                <div className={`sidebar-menu ${isRoot ? 'landing' : ''}`}>
                    <div className={`bg-white grid place-content-center rounded-md absolute z-[2] cursor-pointer border border-solid border-[rgba(206,206,206,1)] lg:border-primary ${isRoot ? ' min-w-7 w-7 h-7 md:min-w-9 md:w-9 md:h-9 -right-[14px] md:right-[-18px] top-6 lg:top-[14px] p-1 md:p-2' : 'min-w-7 w-7 h-7 md:min-w-[30px] md:w-[30px] md:h-[30px] -right-[14px] top-6 lg:top-[35px] p-1'}`} onClick={() => {
                        dispatch(setSidebar(!isCollapsed))
                        setSearchFocus(false)
                    }}>
                        {isRoot ?
                            <svg className="hidden lg:inline-block" width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M2.01742 15.7416C1.68913 15.4176 1.68566 14.8888 2.00966 14.5605L6.40103 10.1111L1.95161 5.71976C1.62332 5.39577 1.61985 4.86695 1.94386 4.53868C2.26787 4.21041 2.79665 4.20694 3.12495 4.53093L7.57436 8.9223C8.23094 9.57027 8.23789 10.6279 7.58987 11.2845L3.19851 15.7339C2.8745 16.0622 2.34571 16.0656 2.01742 15.7416ZM17.0502 15.6429L12.6008 11.2516C11.9443 10.6036 11.9373 9.54594 12.5853 8.8894L16.9767 4.43997C17.3007 4.1117 17.8295 4.10823 18.1577 4.43222C18.486 4.75621 18.4895 5.28503 18.1655 5.6133L13.7741 10.0627L18.2236 14.4541C18.5518 14.7781 18.5553 15.3069 18.2313 15.6352C17.9073 15.9635 17.3785 15.9669 17.0502 15.6429Z" fill="#5D5FEF" />
                            </svg>
                            :
                            <svg className="hidden lg:inline-block" width="100%" height="100%" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" focusable="false">
                                <path d="M17.084 6.66406C17.7743 6.66406 18.334 6.10442 18.334 5.41406C18.334 4.72371 17.7743 4.16406 17.084 4.16406C16.3936 4.16406 15.834 4.72371 15.834 5.41406C15.834 6.10442 16.3936 6.66406 17.084 6.66406Z" fill="#5D5FEF"></path>
                                <path d="M13.7503 6.66406H2.91699C2.22691 6.66406 1.66699 6.10415 1.66699 5.41406C1.66699 4.72398 2.22691 4.16406 2.91699 4.16406H13.7503C14.4404 4.16406 15.0003 4.72398 15.0003 5.41406C15.0003 6.10415 14.4404 6.66406 13.7503 6.66406Z" fill="#5D5FEF"></path>
                                <path d="M13.7503 11.6641H2.91699C2.22691 11.6641 1.66699 11.1041 1.66699 10.4141C1.66699 9.72398 2.22691 9.16406 2.91699 9.16406H13.7503C14.4404 9.16406 15.0003 9.72398 15.0003 10.4141C15.0003 11.1041 14.4404 11.6641 13.7503 11.6641Z" fill="#5D5FEF"></path>
                                <path d="M8.75033 16.6641H2.91699C2.22691 16.6641 1.66699 16.1041 1.66699 15.4141C1.66699 14.724 2.22691 14.1641 2.91699 14.1641H8.75033C9.44041 14.1641 10.0003 14.724 10.0003 15.4141C10.0003 16.1041 9.44041 16.6641 8.75033 16.6641Z" fill="#5D5FEF"></path>
                            </svg>
                        }
                        <IoMdClose className="text-lg text-primary lg:hidden" />
                    </div>
                    <div className="flex flex-col gap-4 justify-between h-full relative pb-5">
                        <div>
                            <ul className={`deep-search-nav menu-list p-0 list-none mb-3 ${!isCollapsed ? "mx-3 sm:mx-4" : ""} ${isRoot ? "hidden" : ""}`} id="pills-tab" role="tablist">
                                <li className="nav-item" role="presentation">
                                    <button className="nav-link active cursor-pointer" onClick={() => handleNewChat()}>
                                        <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M18.0833 9.41667C18.0833 14.2032 14.2032 18.0833 9.41667 18.0833C7.83803 18.0833 6.35808 17.6613 5.08333 16.9238C4.42684 16.5441 1.82471 18.0741 1.29167 17.5417C0.756392 17.0069 2.29079 14.4092 1.90945 13.75C1.17205 12.4752 0.75 10.9952 0.75 9.41667C0.75 4.6302 4.6302 0.75 9.41667 0.75C14.2032 0.75 18.0833 4.6302 18.0833 9.41667Z" stroke="#5d5fef" strokeWidth="1.5"></path><path d="M6.16602 9.41406H12.666" stroke="#5d5fef" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path><path d="M9.41602 6.16406V12.6641" stroke="#5d5fef" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                                        </svg>
                                        <span>Start a new Chat</span>
                                    </button>
                                </li>

                                <li className={`nav-item ${isCollapsed ? 'flex' : 'hidden'}`} role="presentation">
                                    <button className="nav-link active cursor-pointer" onClick={() => handleSearch()}>
                                        <svg stroke="currentColor" fill="#5d5fef" strokeWidth="0" viewBox="0 0 512 512" height="19" width="19" xmlns="http://www.w3.org/2000/svg" ><path d="M443.5 420.2L336.7 312.4c20.9-26.2 33.5-59.4 33.5-95.5 0-84.5-68.5-153-153.1-153S64 132.5 64 217s68.5 153 153.1 153c36.6 0 70.1-12.8 96.5-34.2l106.1 107.1c3.2 3.4 7.6 5.1 11.9 5.1 4.1 0 8.2-1.5 11.3-4.5 6.6-6.3 6.8-16.7.6-23.3zm-226.4-83.1c-32.1 0-62.3-12.5-85-35.2-22.7-22.7-35.2-52.9-35.2-84.9 0-32.1 12.5-62.3 35.2-84.9 22.7-22.7 52.9-35.2 85-35.2s62.3 12.5 85 35.2c22.7 22.7 35.2 52.9 35.2 84.9 0 32.1-12.5 62.3-35.2 84.9-22.7 22.7-52.9 35.2-85 35.2z"></path></svg>
                                    </button>
                                </li>
                            </ul>

                            <div>
                                <div className={`relative mb-5 ${!isCollapsed ? "mx-3 sm:mx-4 rounded-lg bg-white hidden sm:grid" : "h-[40px] w-[40px] rounded-full bg-[#ffffff33] place-items-center hidden"}`}>
                                    <img src={searchIcon} className="absolute left-3.5 md:left-[19px] top-1/2 transform -translate-y-1/2 w-[14px] h-[14px]" alt="" />

                                    {/* <HiSearch className={`${!isCollapsed ? "absolute left-[19px] top-1/2 transform -translate-y-1/2 text-gray-400 text-base" : "text-white"}`} /> */}
                                    {!isCollapsed && <input
                                        type="text"
                                        placeholder="Search..."
                                        className="w-full pl-[36px] md:pl-[42px] pr-4 py-2.5 md:py-3 outline-none text-sm text-black/90  focus:border-primary/60 border border-[rgba(194,194,194,0.5019607843)] rounded-lg placeholder:text-sm placeholder:text-black/30"
                                        value={search}
                                        autoFocus={searchFocus}
                                        onChange={(e) => {
                                            setSearch(e.target.value)
                                        }}
                                        onBlur={() => {
                                            if (search.trim() !== "") {
                                                fetchChatSession()
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                fetchChatSession(); // call only on Enter key
                                            }
                                        }}
                                    />}
                                </div>

                                {/* conversation history list */}
                                {!isCollapsed && (
                                    <>
                                        <div hidden={!isLoading}>
                                            {Array.from({ length: 10 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="animate-pulse p-4 rounded-xl space-y-4"
                                                >
                                                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                                                </div>
                                            ))}
                                        </div>



                                        {/* Recent History */}
                                        {(recent_history.concat(older_history).length > 0 && !isLoading) && (
                                            <ConversationAccordion
                                                chatHistory={recent_history.concat(older_history)}
                                                chatSessionUUID={chatSessionUUID || ""}
                                                isRoot={isRoot}
                                                isCollapsed={false}
                                                search={search}
                                                onNavigate={(item) => handleNavigate(item)}
                                                onDelete={(id) => {
                                                    setIsDeleteModal(true);
                                                    setDeleteSessionId(id);
                                                }}
                                            />
                                        )}

                                        {/* No Results Message */}
                                        {recent_history.length === 0 && older_history.length === 0 && !isLoading && (
                                            <ul className="h-full min-h-fit mb-2">
                                                <li
                                                    className={`mx-3 px-3 my-6 py-3 text-sm font-normal text-[#00000080] bg-[linear-gradient(0deg,#cacfff1a,#cacfff1a),linear-gradient(0deg,#fff,#fff)] border border-primary border-dashed rounded-lg`}
                                                >
                                                    {search.trim()
                                                        ? "No conversations match your search"
                                                        : "No recent conversations yet"
                                                    }
                                                </li>
                                            </ul>
                                        )}

                                    </>
                                )}

                            </div>
                        </div>
                    </div>
                    <div>
                    </div>
                </div >

            </div >


            {/* delete confirmation modal */}
            <Modal onClose={() => setIsDeleteModal(false)} className="max-w-md" title='' isOpen={isDeleteModal}>
                <div className='flex flex-col items-center justify-center'>
                    {/* <div className="min-w-20 w-20 h-20 rounded-2xl grid place-items-center border border-neutral-200 mx-auto mb-4">
                        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g opacity="0.55">
                                <path d="M40.5704 19.1367C39.8321 19.3828 39.2345 19.9219 38.9062 20.625C39.0469 20.332 39.2344 20.0625 39.4688 19.8281C39.7853 19.5117 40.1603 19.2773 40.5704 19.1367Z" fill="#8DD1FF" />
                                <path d="M60 44.2969C60 52.2422 53.5664 58.6758 45.6211 58.6758C37.6758 58.6758 31.2422 52.2422 31.2422 44.2969C31.2422 38.543 38.7773 29.3555 42.9375 24.7148H48.293C52.4648 29.3555 60 38.543 60 44.2969ZM48.2344 18.9844L49.8047 12.5391H41.4258L42.9961 18.9844H48.2344Z" fill="#5D5FEF" />
                                <path d="M4.73438 18.9844H42.9375V24.7266C38.7773 29.3555 31.2422 38.5547 31.2422 44.3086C31.2422 46.2891 31.6406 48.1758 32.3672 49.8984C33.6094 52.8516 35.8125 55.3008 38.5898 56.8477C37.3828 57.9961 35.7539 58.6875 33.9844 58.6875H16.3828C13.0547 58.6875 10.2305 56.25 9.75 52.9687L4.73438 18.9844ZM41.0508 3.22266C39.4688 3.22266 38.1797 4.51172 38.1797 6.09375C38.1797 7.67578 39.4688 8.96484 41.0508 8.96484C42.6328 8.96484 43.9219 7.67578 43.9219 6.09375C43.9219 4.5 42.6445 3.22266 41.0508 3.22266ZM52.2305 2.27344L49.793 7.46484L54.9844 9.90234L57.4219 4.71094L52.2305 2.27344Z" fill="#676767" />
                                <path d="M32.8477 9.31641V12.5391H17.0742V9.31641C17.0742 7.53516 18.5156 6.09375 20.2969 6.09375H29.625C31.4063 6.09375 32.8477 7.53516 32.8477 9.31641ZM17.5195 25.875C16.9922 25.875 16.5703 26.2969 16.5703 26.8242V50.8242C16.5703 51.3516 16.9922 51.7734 17.5195 51.7734C18.0469 51.7734 18.4688 51.3516 18.4688 50.8242V26.8242C18.457 26.2969 18.0352 25.875 17.5195 25.875ZM25.1836 25.875C24.6563 25.875 24.2344 26.2969 24.2344 26.8242V50.8242C24.2344 51.3516 24.6563 51.7734 25.1836 51.7734C25.7109 51.7734 26.1328 51.3516 26.1328 50.8242V26.8242C26.1211 26.2969 25.6992 25.875 25.1836 25.875ZM53.7305 43.6172C53.2031 43.6172 52.7813 44.0391 52.7813 44.5664C52.7813 48.375 49.6875 51.4688 45.8789 51.4688C45.3516 51.4688 44.9297 51.8906 44.9297 52.418C44.9297 52.9453 45.3516 53.3672 45.8789 53.3672C50.7305 53.3672 54.6797 49.418 54.6797 44.5664C54.6797 44.0391 54.2578 43.6172 53.7305 43.6172ZM47.332 3.22266C47.8594 3.22266 48.2813 2.80078 48.2813 2.27344C48.2813 1.74609 47.8594 1.32422 47.332 1.32422C46.8047 1.32422 46.3828 1.74609 46.3828 2.27344C46.3828 2.78906 46.8164 3.22266 47.332 3.22266ZM53.6133 15.7617C54.1406 15.7617 54.5625 15.3398 54.5625 14.8125C54.5625 14.2852 54.1406 13.8633 53.6133 13.8633C53.0859 13.8633 52.6641 14.2852 52.6641 14.8125C52.6641 15.3281 53.0859 15.7617 53.6133 15.7617ZM52.6055 21.8437C52.6055 20.2617 51.3164 18.9727 49.7344 18.9727H41.5078C39.9258 18.9727 38.6367 20.2617 38.6367 21.8437C38.6367 23.4258 39.9258 24.7148 41.5078 24.7148H49.7344C51.3164 24.7148 52.6055 23.4375 52.6055 21.8437Z" fill="#282970" />
                                <path d="M43.0078 18.9727H2.85938C1.27734 18.9727 0 17.5313 0 15.7617C0 14.8711 0.316406 14.0625 0.832031 13.4883C1.34766 12.9023 2.0625 12.5391 2.85938 12.5391H41.4375L43.0078 18.9727Z" fill="#979797" />
                            </g>
                        </svg>
                    </div> */}
                    <div className="mx-auto max-w-[98px] mb-3">
                        <img src={deleteModalIcon} className="w-full" alt="Delete" />
                    </div>
                    <h4 className="text-xl font-bold text-neutral-700 mx-auto mb-3 leading-none">Are you sure?</h4>
                    <p className="text-sm font-normal leading-snug text-neutral-500 text-center max-w-4xs px-3 mx-auto">Are you sure you want to delete this item?</p>
                    <div className="flex justify-center gap-3 py-6 px-5">
                        <button
                            disabled={isDeleting}
                            style={{ cursor: isDeleting ? "not-allowed" : "pointer" }}
                            onClick={() => setIsDeleteModal(false)}
                            className="bg-primary/30 hover:bg-primary/40 text-black/80 font-medium text-sm px-5 py-3 cursor-pointer leading-none rounded-lg shadow transition duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={isDeleting}
                            style={{ cursor: isDeleting ? "not-allowed" : "pointer" }}
                            onClick={() => deleteChatSession(deleteSessionId)}
                            className="bg-primary hover:bg-primary/90 text-white font-medium text-sm px-5 py-3 cursor-pointer leading-none rounded-lg shadow transition duration-200"
                        >   {isDeleting ? "Deleting" : "Delete"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default React.memo(SidebarLeft);
