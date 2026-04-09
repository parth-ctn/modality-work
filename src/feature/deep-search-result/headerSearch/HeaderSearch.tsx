import React, { useCallback, useEffect, useState } from "react";
import logoSmallScreen from "../../../assets/logos/searchit-half-logo.svg";
import { useNavigate } from "react-router-dom";
import { selectAuth } from "../../../store/selectors/selectAuthStatus";
import { useDispatch, useSelector } from "react-redux";
import { clearAuth } from "../../../store/slices/authSlice";
import { selectHeaderZIndex } from "../../../store/slices/headerZIndexSlice";
import { setSidebar } from "../../../store/slices/sidebarSlice";
import { LOGIN_URL, } from "../../../services/apiEnv";
import { dashboardUrl } from "../../../utils/static_utils";
import SliderHeader from "../../../component/Common/header/SliderHeader";
import { selectFingerprint } from "../../../store/selectors/selectFingerprint";
import DashboardIcon from "../../../component/Icons/DashboardIcon";
import { useLatestCredits } from "../../../hooks/useLatestCredits";

const HeaderSearch: React.FC = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const getLatestCredit = useLatestCredits();

    const { isAuthenticated } = useSelector(selectAuth);
    const { visitorId } = useSelector(selectFingerprint);
    const isActive = useSelector(selectHeaderZIndex);

    const [isScroll, setIsScroll] = useState(false);
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => setIsScroll(window.scrollY > 50);
        window.addEventListener("scroll", handleScroll);
        
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const toggleSidebar = useCallback(() => setIsOpen((prev) => !prev), []);

    const handleAuthClick = useCallback(() => {
        if (isAuthenticated) dispatch(clearAuth());
        window.location.href = LOGIN_URL

    }, [dispatch, navigate, isAuthenticated]);

    // fetch lates Credit
    useEffect(() => {
        if (visitorId) {
            getLatestCredit(visitorId);
        }
    }, [getLatestCredit, visitorId]);

    return (
        <>
            {/* Mobile Screen */}
            <div className="flex lg:hidden items-center justify-between w-full px-5 py-3 bg-gradient-to-b from-[#eeeffe] to-[#eeeffe] sticky top-0 z-[9]">
                <div className="flex items-center gap-x-2">
                    <img loading='lazy' src={logoSmallScreen} className="w-9 h-9" alt="Logo" />

                    {/* history sidebar button */}
                    <button
                        aria-label="Open sidebar"
                        className="flex items-center justify-center gap-[3px] w-[33px] h-[33px] p-1 bg-white border border-stone-300 rounded-md cursor-pointer"
                        onClick={() => { dispatch(setSidebar(false)) }}
                    >
                        <span className="bg-black rounded-full w-[3px] h-[3px]"></span>
                        <span className="bg-black rounded-full w-[3px] h-[3px]"></span>
                        <span className="bg-black rounded-full w-[3px] h-[3px]"></span>
                    </button>
                </div>

                <div className="flex items-center gap-x-1">

                    {/* dashboard menu */}
                    <a
                        className="bg-white border border-stone-300 rounded-md cursor-pointer grid place-items-center w-8 xl:w-10 h-8 xl:h-10 p-1"
                        aria-label="Navigate dashboard"
                        href={dashboardUrl}>
                        <DashboardIcon />
                    </a>
                </div>
            </div>

            <SliderHeader isOpen={isOpen} handleAuthClick={handleAuthClick} toggleSidebar={toggleSidebar} getCreditData={() => getLatestCredit(visitorId)} />
        </>
    );
};

export default React.memo(HeaderSearch);