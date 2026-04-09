import React, { useMemo } from "react";
import { useEffect, useRef, useState, useCallback } from "react";
import { HiUserCircle } from "react-icons/hi";
import logo from "../../../assets/logos/logo-webMap-white.svg";
import logoSmallScreen from "../../../assets/logos/searchit-half-logo.svg";
import { useDispatch, useSelector } from "react-redux";
import { selectAuth } from "../../../store/selectors/selectAuthStatus";
import { clearAuth } from "../../../store/slices/authSlice";
import { NavLink, useNavigate } from "react-router-dom";
import { selectFingerprint } from "../../../store/selectors/selectFingerprint";
import { CMSApi } from "../../../services/apiService";
import { checkCurrentCredits, } from "../../../services/apiEndPoint";
import { LOGIN_URL, SCRAPPER_URL, } from "../../../services/apiEnv";
import { selectCredits, setCredits } from "../../../store/slices/creditsSlice";
import { setSidebar } from "../../../store/slices/sidebarSlice";
import userIcon from "../../../assets/user-avatar.png"
import { IoIosArrowDown } from "react-icons/io";
import SliderHeader from "./SliderHeader";
import { dashboardUrl } from "../../../utils/static_utils";
import { getHeaderOptions } from '../../../utils/static_utils';

// 🔹 Optimized memoized credit display component
const CreditsUi = React.memo(({ label, initialCredits = 0, loading, onRefresh }: {
    label: string;
    initialCredits?: number;
    loading: boolean;
    onRefresh?: () => void;
}) => {
    const [showCredits, setShowCredits] = useState(false);
    const toggleCredits = () => setShowCredits((prev) => !prev);

    return (
        <div className="bg-[#b0b1f726] border border-[var(--color-blue-medium)] rounded-[10px] px-3 py-[5px] flex flex-col min-w-32">
            <h5 className="text-[12px] font-medium">{label}</h5>
            <div className="flex justify-between items-center gap-3">
                {loading ? (
                    <span className="px-4 py-1 rounded-lg animate-pulse bg-gray-200 w-14 h-4" />
                ) : (
                    <h6 className="text-sm font-medium tracking-wider">
                        {showCredits ? initialCredits : "****"}
                    </h6>
                )}
                <div className="flex items-center gap-1">
                    <button onClick={toggleCredits} className="cursor-pointer bg-[var(--color-blue-medium)] rounded-full w-[22px] h-[22px] grid place-items-center" aria-label="Toggle credits visibility">
                        {showCredits ? (
                            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M11.8616 3.72746L9.02569 1.71435C8.21824 1.14118 7.16257 0.813011 6.05313 0.79037C4.93938 0.767073 3.9018 1.05571 3.13282 1.60166L0.138187 3.72746C0.0954661 3.75779 0.0606278 3.79791 0.0365866 3.84446C0.0125453 3.89101 0 3.94264 0 3.99503C0 4.04742 0.0125453 4.09905 0.0365866 4.1456C0.0606278 4.19215 0.0954661 4.23226 0.138187 4.26259L2.97412 6.27571C3.78159 6.84887 4.83724 7.17704 5.94668 7.19968C5.9876 7.20054 6.02841 7.20096 6.06912 7.20095C7.13667 7.20095 8.12627 6.91428 8.86711 6.38837L11.8618 4.26259C11.9045 4.23226 11.9394 4.19215 11.9634 4.1456C11.9875 4.09905 12 4.04742 12 3.99503C12 3.94264 11.9875 3.89101 11.9634 3.84446C11.9394 3.79791 11.9045 3.75779 11.8618 3.72746H11.8616ZM8.48707 5.85325C7.13897 6.81032 4.78819 6.75873 3.35381 5.74058L0.89489 3.995L3.51265 2.13676C4.86084 1.17976 7.21163 1.2313 8.646 2.24947L11.1049 3.995L8.48707 5.85325ZM5.99991 1.95025C5.59549 1.95025 5.20015 2.07017 4.86388 2.29485C4.52762 2.51954 4.26554 2.83889 4.11077 3.21253C3.95601 3.58616 3.91552 3.9973 3.99442 4.39395C4.07332 4.7906 4.26807 5.15495 4.55404 5.44091C4.84001 5.72688 5.20435 5.92163 5.601 6.00052C5.99765 6.07942 6.40879 6.03892 6.78243 5.88415C7.15606 5.72938 7.47541 5.46729 7.70009 5.13103C7.92477 4.79476 8.04469 4.39942 8.04469 3.995C8.04407 3.45289 7.82844 2.93315 7.4451 2.54982C7.06176 2.16649 6.54202 1.95086 5.99991 1.95025Z"
                                    fill="white" />
                            </svg>
                            // <FiEye size={25} color="white" className="bg-[var(--color-blue-medium)] rounded-full p-1.5" />
                        ) : (
                            // <FiEyeOff size={25} color="white" />
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                                <g id="SVGRepo_iconCarrier">
                                    <path fillRule="evenodd" clipRule="evenodd"
                                        d="M20.5303 4.53033C20.8232 4.23744 20.8232 3.76256 20.5303 3.46967C20.2374 3.17678 19.7626 3.17678 19.4697 3.46967L3.46967 19.4697C3.17678 19.7626 3.17678 20.2374 3.46967 20.5303C3.76256 20.8232 4.23744 20.8232 4.53033 20.5303L7.37723 17.6834C8.74353 18.3266 10.3172 18.75 12 18.75C14.684 18.75 17.0903 17.6729 18.8206 16.345C19.6874 15.6797 20.4032 14.9376 20.9089 14.2089C21.4006 13.5003 21.75 12.7227 21.75 12C21.75 11.2773 21.4006 10.4997 20.9089 9.79115C20.4032 9.06244 19.6874 8.32028 18.8206 7.65503C18.5585 7.45385 18.2808 7.25842 17.989 7.07163L20.5303 4.53033ZM16.8995 8.16113L15.1287 9.93196C15.5213 10.5248 15.75 11.2357 15.75 12C15.75 14.0711 14.0711 15.75 12 15.75C11.2357 15.75 10.5248 15.5213 9.93196 15.1287L8.51524 16.5454C9.58077 16.9795 10.7621 17.25 12 17.25C14.2865 17.25 16.3802 16.3271 17.9073 15.155C18.6692 14.5703 19.2714 13.9374 19.6766 13.3536C20.0957 12.7497 20.25 12.2773 20.25 12C20.25 11.7227 20.0957 11.2503 19.6766 10.6464C19.2714 10.0626 18.6692 9.42972 17.9073 8.84497C17.5941 8.60461 17.2571 8.37472 16.8995 8.16113ZM11.0299 14.0307C11.3237 14.1713 11.6526 14.25 12 14.25C13.2426 14.25 14.25 13.2426 14.25 12C14.25 11.6526 14.1713 11.3237 14.0307 11.0299L11.0299 14.0307Z"
                                        fill="#fff"></path>
                                    <path
                                        d="M12 5.25C13.0323 5.25 14.0236 5.40934 14.9511 5.68101C15.1296 5.73328 15.1827 5.95662 15.0513 6.0881L14.2267 6.91265C14.1648 6.97451 14.0752 6.99928 13.99 6.97967C13.3506 6.83257 12.6839 6.75 12 6.75C9.71345 6.75 7.61978 7.67292 6.09267 8.84497C5.33078 9.42972 4.72857 10.0626 4.32343 10.6464C3.90431 11.2503 3.75 11.7227 3.75 12C3.75 12.2773 3.90431 12.7497 4.32343 13.3536C4.67725 13.8635 5.18138 14.4107 5.81091 14.9307C5.92677 15.0264 5.93781 15.2015 5.83156 15.3078L5.12265 16.0167C5.03234 16.107 4.88823 16.1149 4.79037 16.0329C4.09739 15.4517 3.51902 14.8255 3.0911 14.2089C2.59937 13.5003 2.25 12.7227 2.25 12C2.25 11.2773 2.59937 10.4997 3.0911 9.79115C3.59681 9.06244 4.31262 8.32028 5.17941 7.65503C6.90965 6.32708 9.31598 5.25 12 5.25Z"
                                        fill="#fff"></path>
                                    <path
                                        d="M12 8.25C12.1185 8.25 12.2357 8.25549 12.3513 8.26624C12.5482 8.28453 12.6194 8.51991 12.4796 8.6597L11.2674 9.87196C10.6141 10.0968 10.0968 10.6141 9.87196 11.2674L8.6597 12.4796C8.51991 12.6194 8.28453 12.5482 8.26624 12.3513C8.25549 12.2357 8.25 12.1185 8.25 12C8.25 9.92893 9.92893 8.25 12 8.25Z"
                                        fill="#fff"></path>
                                </g>
                            </svg>
                        )}
                    </button>
                    <button onClick={onRefresh} disabled={loading} aria-label="Refresh credits" className="cursor-pointer bg-white rounded-full p-1 w-[22px] h-[22px] grid place-items-center">
                        {/* <FiRefreshCcw size={23} color="#5D5FEF" className="bg-white rounded-full p-1" /> */}
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" clipRule="evenodd"
                                d="M7.44509 2.77858C7.41141 2.65558 7.40486 2.52696 7.42685 2.39975C7.46426 2.18321 7.58024 1.99146 7.75048 1.85817L9.06281 0.833464C9.44351 0.536482 9.99398 0.6043 10.291 0.98453C10.5879 1.36523 10.5206 1.9157 10.1399 2.21268L10.11 2.23606C12.0803 3.22569 13.4338 5.2648 13.4338 7.61821C13.4338 10.4038 11.5369 12.7501 8.966 13.4353C8.49925 13.5597 8.01987 13.2819 7.89546 12.8152C7.77106 12.3484 8.04887 11.869 8.51515 11.7446C10.3391 11.2587 11.6837 9.59419 11.6837 7.61821C11.6837 6.05005 10.8368 4.67786 9.5754 3.93564C9.69045 4.39537 9.41686 4.86587 8.95712 4.99168C8.4913 5.11889 8.01006 4.84435 7.88284 4.37854L7.44509 2.77858Z"
                                fill="#B0B1F7" />
                            <path fillRule="evenodd" clipRule="evenodd"
                                d="M5.38812 1.94978C5.84271 1.78702 6.34406 2.02414 6.50635 2.47873C6.66911 2.93332 6.432 3.43468 5.97741 3.59744C4.32694 4.18766 3.14462 5.76657 3.14462 7.61908C3.14462 9.59506 4.48922 11.2596 6.3132 11.7455C6.77948 11.8699 7.0573 12.3493 6.93289 12.816C6.80849 13.2828 6.32911 13.5606 5.86235 13.4362C3.29148 12.751 1.39453 10.4046 1.39453 7.61908C1.39453 5.00752 3.06137 2.78226 5.38812 1.94978Z"
                                fill="#5D5FEF" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
});

const LandingNav = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { visitorId } = useSelector(selectFingerprint);
    const { isAuthenticated, username } = useSelector(selectAuth);

    const [loading, setLoading] = useState(false);
    const { modality_credits } = useSelector(selectCredits);

    const HeaderOptions = useMemo(
        () => getHeaderOptions(isAuthenticated),
        [isAuthenticated]
    );

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const getLatestCredit = async () => {
        setLoading(true);

        try {
            const payload = {
                visitor_id: visitorId,
            };
            const res = await CMSApi.get(checkCurrentCredits, payload)
            if (res.status == 200) {
                const data = {
                    modality_credits: res?.data?.modality_module || 0,
                }
                dispatch(setCredits(data))
            }
        } catch (error) {
            console.log(error);

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getLatestCredit()
    }, [])

    // 🔹 Handle login/logout
    const handleAuthClick = useCallback(() => {
        if (isAuthenticated) dispatch(clearAuth());
        window.location.href = LOGIN_URL
    }, [dispatch, navigate, isAuthenticated]);


    // 🔹 Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // toggleSidebar for small screen
    const toggleSidebar = () => {
        setIsOpen(!isOpen)
    }

    return (
        <>
            <header className="bg-[#3b3c98] lg:bg-[#2E2F76] text-white flex justify-between items-center px-4 xl:px-6 py-3 sm:py-2 xl:py-2.5 sm:border-b sm:border-[#575D8F] shadow-[4px_4px_36px_rgba(0,0,0,0.07)];]">
                {/* 🔹 Desktop Left */}
                <div className="hidden lg:flex items-center me-3 space-x-4 xl:space-x-6">
                    <a href={`${SCRAPPER_URL}/webmap-scan`}>
                        <img src={logo} className="w-[174px] cursor-pointer" alt="Logo" />
                    </a>
                    <div className="flex space-x-2.5 xl:space-x-3.5">
                        {HeaderOptions.map((tab) => (
                            <NavLink hidden={!tab.authorizedMenu} key={tab.name} to={tab.url} className={`cursor-pointer text-sm px-3 xl:px-4 py-1.5 leading-4 rounded-md transition duration-300 ${tab.selected
                                ? "bg-[#0003]" : "hover:bg-[#0003]"}`}>
                                {tab.name.charAt(0).toUpperCase() + tab.name.slice(1)}
                            </NavLink>
                        ))}
                    </div>
                </div>

                {/* 🔹 Desktop Right */}
                <div className="hidden lg:flex gap-2 items-center">
                    {/* <CreditsUi
                        
                        label="Credits"
                        initialCredits={modality_credits}
                        loading={loading}
                        onRefresh={getLatestCredit}
                    /> */}

                    {/* Dropdown */}
                    <div hidden className="relative inline-block text-left" ref={dropdownRef}>
                        <div
                            className="flex gap-1 justify-center items-center bg-[#b0b1f726] border border-[var(--color-blue-medium)] rounded-[10px] pt-2 pb-[9px] px-1.5 cursor-pointer"
                            onClick={() => setIsDropdownOpen((prev) => !prev)}
                        >
                            <img src={userIcon} className="bg-[#cacfff] rounded-full p-0.5" />
                            {/* <HiUserCircle size={35} color="var(--color-blue-medium)" className="bg-white rounded-full" /> */}
                            <IoIosArrowDown className={`text-white min-w-3 transition duration-150 ease-in-out ${isDropdownOpen && '-rotate-180'}`} size={18} />
                        </div>

                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-1 w-64 bg-[var(--color-blue-dark-muted)] border border-[var(--color-blue-medium)] rounded-[10px] p-3 shadow-lg z-50">
                                <ul className="space-y-2">
                                    <li className="px-2 py-2 flex items-center gap-1.5 bg-[#CACFFF] rounded-xl">
                                        <HiUserCircle size={30} color="var(--color-blue-medium)" className="bg-white rounded-full" />
                                        <span className="text-black text-base font-semibold truncate">{username}</span>
                                    </li>
                                    <li
                                        className="px-2 py-3 bg-[var(--color-blue-medium)] rounded-lg cursor-pointer text-center text-sm"
                                        onClick={handleAuthClick}
                                    >
                                        {isAuthenticated ? "Sign out" : "Sign In"}
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* dashboard icon */}
                    <a href={dashboardUrl}>
                        <div className="text-white mr-8 bg-[#0003] border border-[#0003] min-w-[40px] h-[40px] w-[40px] rounded-[10px] cursor-pointer grid place-items-center">
                            <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M6.39062 0H2.20313C1.61945 0.00205883 1.06028 0.234834 0.647555 0.647555C0.234834 1.06028 0.00205883 1.61945 0 2.20313V6.39062C0.00205883 6.9743 0.234834 7.53347 0.647555 7.9462C1.06028 8.35892 1.61945 8.59169 2.20313 8.59375H6.39062C6.9743 8.59169 7.53347 8.35892 7.9462 7.9462C8.35892 7.53347 8.59169 6.9743 8.59375 6.39062V2.20313C8.59169 1.61945 8.35892 1.06028 7.9462 0.647555C7.53347 0.234834 6.9743 0.00205883 6.39062 0ZM7.03125 6.39062C7.03125 6.56053 6.96376 6.72347 6.84362 6.84362C6.72347 6.96376 6.56053 7.03125 6.39062 7.03125H2.20313C2.03322 7.03125 1.87028 6.96376 1.75013 6.84362C1.62999 6.72347 1.5625 6.56053 1.5625 6.39062V2.20313C1.5625 2.03322 1.62999 1.87028 1.75013 1.75013C1.87028 1.62999 2.03322 1.5625 2.20313 1.5625H6.39062C6.56053 1.5625 6.72347 1.62999 6.84362 1.75013C6.96376 1.87028 7.03125 2.03322 7.03125 2.20313V6.39062Z" fill="currentColor" />
                                <path d="M16.5469 0H12.3594C11.7757 0.00205883 11.2165 0.234834 10.8038 0.647555C10.3911 1.06028 10.1583 1.61945 10.1562 2.20313V6.39062C10.1583 6.9743 10.3911 7.53347 10.8038 7.9462C11.2165 8.35892 11.7757 8.59169 12.3594 8.59375H16.5469C17.1305 8.59169 17.6897 8.35892 18.1024 7.9462C18.5152 7.53347 18.7479 6.9743 18.75 6.39062V2.20313C18.7479 1.61945 18.5152 1.06028 18.1024 0.647555C17.6897 0.234834 17.1305 0.00205883 16.5469 0ZM17.1875 6.39062C17.1875 6.56053 17.12 6.72347 16.9999 6.84362C16.8797 6.96376 16.7168 7.03125 16.5469 7.03125H12.3594C12.1895 7.03125 12.0265 6.96376 11.9064 6.84362C11.7862 6.72347 11.7188 6.56053 11.7188 6.39062V2.20313C11.7188 2.03322 11.7862 1.87028 11.9064 1.75013C12.0265 1.62999 12.1895 1.5625 12.3594 1.5625H16.5469C16.7168 1.5625 16.8797 1.62999 16.9999 1.75013C17.12 1.87028 17.1875 2.03322 17.1875 2.20313V6.39062Z" fill="currentColor" />
                                <path d="M6.39062 10.1562H2.20313C1.61945 10.1583 1.06028 10.3911 0.647555 10.8038C0.234834 11.2165 0.00205883 11.7757 0 12.3594V16.5469C0.00205883 17.1305 0.234834 17.6897 0.647555 18.1024C1.06028 18.5152 1.61945 18.7479 2.20313 18.75H6.39062C6.9743 18.7479 7.53347 18.5152 7.9462 18.1024C8.35892 17.6897 8.59169 17.1305 8.59375 16.5469V12.3594C8.59169 11.7757 8.35892 11.2165 7.9462 10.8038C7.53347 10.3911 6.9743 10.1583 6.39062 10.1562ZM7.03125 16.5469C7.03125 16.7168 6.96376 16.8797 6.84362 16.9999C6.72347 17.12 6.56053 17.1875 6.39062 17.1875H2.20313C2.03322 17.1875 1.87028 17.12 1.75013 16.9999C1.62999 16.8797 1.5625 16.7168 1.5625 16.5469V12.3594C1.5625 12.1895 1.62999 12.0265 1.75013 11.9064C1.87028 11.7862 2.03322 11.7188 2.20313 11.7188H6.39062C6.56053 11.7188 6.72347 11.7862 6.84362 11.9064C6.96376 12.0265 7.03125 12.1895 7.03125 12.3594V16.5469Z" fill="currentColor" />
                                <path d="M16.5469 10.1562H12.3594C11.7757 10.1583 11.2165 10.3911 10.8038 10.8038C10.3911 11.2165 10.1583 11.7757 10.1562 12.3594V16.5469C10.1583 17.1305 10.3911 17.6897 10.8038 18.1024C11.2165 18.5152 11.7757 18.7479 12.3594 18.75H16.5469C17.1305 18.7479 17.6897 18.5152 18.1024 18.1024C18.5152 17.6897 18.7479 17.1305 18.75 16.5469V12.3594C18.7479 11.7757 18.5152 11.2165 18.1024 10.8038C17.6897 10.3911 17.1305 10.1583 16.5469 10.1562ZM17.1875 16.5469C17.1875 16.7168 17.12 16.8797 16.9999 16.9999C16.8797 17.12 16.7168 17.1875 16.5469 17.1875H12.3594C12.1895 17.1875 12.0265 17.12 11.9064 16.9999C11.7862 16.8797 11.7188 16.7168 11.7188 16.5469V12.3594C11.7188 12.1895 11.7862 12.0265 11.9064 11.9064C12.0265 11.7862 12.1895 11.7188 12.3594 11.7188H16.5469C16.7168 11.7188 16.8797 11.7862 16.9999 11.9064C17.12 12.0265 17.1875 12.1895 17.1875 12.3594V16.5469Z" fill="currentColor" />
                            </svg>
                        </div>
                    </a>
                </div>

                {/* 🔹 Mobile */}
                <div className="w-full flex items-center justify-between gap-2 lg:hidden">
                    <div className="flex items-center gap-x-2">
                        <img src={logoSmallScreen} className="w-9 h-9" alt="Logo" />
                        {/* new sidebar menu button */}
                        <button onClick={() => { dispatch(setSidebar(false)) }} aria-label="Open sidebar"
                            className="flex items-center justify-center gap-[3px] w-[33px] h-[33px] p-1 bg-black/20 border border-[#B4B5FF] rounded-md cursor-pointer" >
                            <span className="bg-white rounded-full w-[3px] h-[3px]"></span>
                            <span className="bg-white rounded-full w-[3px] h-[3px]"></span>
                            <span className="bg-white rounded-full w-[3px] h-[3px]"></span>
                        </button>
                    </div>
                    <div className="flex gap-x-2">
                        <button onClick={toggleSidebar} aria-label="Open sidebar"
                            className="grid place-items-center w-[33px] h-[33px] p-1 bg-black/20 border border-[#B4B5FF] rounded-md cursor-pointer" >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <g clip-path="url(#clip0_9897_31168)">
                                    <path d="M13.125 12.25H0.875006C0.391736 12.25 0 11.8582 0 11.375C0 10.8918 0.391736 10.5 0.875006 10.5H13.125C13.6083 10.5 14 10.8918 14 11.375C14 11.8582 13.6083 12.25 13.125 12.25Z" fill="white" />
                                    <path d="M13.125 7.87498H0.875006C0.391736 7.87498 0 7.48324 0 7.00001C0 6.51677 0.391736 6.125 0.875006 6.125H13.125C13.6083 6.125 14 6.51674 14 7.00001C14 7.48327 13.6083 7.87498 13.125 7.87498Z" fill="white" />
                                    <path d="M13.125 3.50001H0.875006C0.391736 3.50001 0 3.10827 0 2.62501C0 2.14174 0.391736 1.75 0.875006 1.75H13.125C13.6083 1.75 14 2.14174 14 2.62501C14 3.10827 13.6083 3.50001 13.125 3.50001Z" fill="white" />
                                </g>
                                <defs>
                                    <clipPath id="clip0_9897_31168">
                                        <rect width="14" height="14" fill="white" />
                                    </clipPath>
                                </defs>
                            </svg>
                        </button>
                        <a href={`${SCRAPPER_URL}/workspace/projects`} className="grid place-items-center w-[33px] h-[33px] p-1 bg-black/20 border border-[#B4B5FF] rounded-md cursor-pointer no-underline">
                            <svg width="15" height="15" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <g clip-path="url(#clip0_9897_31186)">
                                    <mask id="mask0_9897_31186" maskUnits="userSpaceOnUse" x="0" y="0" width="14" height="14">
                                        <path d="M0 9.53674e-07H14V14H0V9.53674e-07Z" fill="white" />
                                    </mask>
                                    <g mask="url(#mask0_9897_31186)">
                                        <path d="M6.01562 6.01562C6.01562 6.61968 5.52593 7.10938 4.92187 7.10938H1.64062C1.03657 7.10938 0.546875 6.61968 0.546875 6.01562V1.64062C0.546875 1.03657 1.03657 0.546875 1.64062 0.546875H4.92187C5.52593 0.546875 6.01562 1.03657 6.01562 1.64062V6.01562Z" stroke="white" stroke-miterlimit="10" />
                                        <path d="M13.4531 12.3594C13.4531 12.9634 12.9634 13.4531 12.3594 13.4531H9.07812C8.47407 13.4531 7.98438 12.9634 7.98438 12.3594V7.98438C7.98438 7.38032 8.47407 6.89062 9.07812 6.89062H12.3594C12.9634 6.89062 13.4531 7.38032 13.4531 7.98438V12.3594Z" stroke="white" stroke-miterlimit="10" />
                                        <path d="M6.01562 12.3594C6.01562 12.9634 5.52593 13.4531 4.92187 13.4531H1.64062C1.03657 13.4531 0.546875 12.9634 0.546875 12.3594V10.1719C0.546875 9.56782 1.03657 9.07812 1.64062 9.07812H4.92187C5.52593 9.07812 6.01562 9.56782 6.01562 10.1719V12.3594Z" stroke="white" stroke-miterlimit="10" />
                                        <path d="M13.4531 3.82812C13.4531 4.43218 12.9634 4.92188 12.3594 4.92188H9.07812C8.47407 4.92188 7.98438 4.43218 7.98438 3.82812V1.64062C7.98438 1.03657 8.47407 0.546875 9.07812 0.546875H12.3594C12.9634 0.546875 13.4531 1.03657 13.4531 1.64062V3.82812Z" stroke="white" stroke-miterlimit="10" />
                                    </g>
                                </g>
                                <defs>
                                    <clipPath id="clip0_9897_31186">
                                        <rect width="14" height="14" fill="white" />
                                    </clipPath>
                                </defs>
                            </svg>
                        </a>
                    </div>
                </div>
            </header>
            <SliderHeader isOpen={isOpen} handleAuthClick={handleAuthClick} toggleSidebar={toggleSidebar} getCreditData={getLatestCredit} />
        </>
    );
};

export default LandingNav;
