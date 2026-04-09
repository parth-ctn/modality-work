import React from 'react';
import LandingNav from '../Common/header/LandingNav';
import { Outlet } from 'react-router-dom';
import { SidebarProvider } from '../../context/SidebarContext';
import SidebarLeft from '../sidebarLeft/SidebarLeft';
import { selectSidebar, toggleSidebar } from '../../store/slices/sidebarSlice';
import { useDispatch, useSelector } from 'react-redux';

const MainLayout: React.FC = () => {
    const dispatch = useDispatch()
    const isCollapsed = useSelector(selectSidebar);

    return (
        <SidebarProvider>
            <div className="flex flex-col h-screen max-h-screen lg:overflow-hidden">
                <LandingNav />

                <div className="flex h-full relative lg:min-h-[calc(100vh-87px)] flex-1">
                    <SidebarLeft />

                    {/* Sidebar Toggle Button */}
                    <div hidden={!isCollapsed} className='fixed left-[61px] z-[1] top-[77px]'>
                        <button aria-label="Open sidebar" className="hidden lg:flex flex-col items-center w-fit p-2 bg-[rgba(176,177,247,0.15)] border border-solid border-primary rounded-md cursor-pointer" onClick={() => {dispatch(toggleSidebar())}}>
                            <svg width="17px" height="16px" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
                                <path d="M15.6923 0H1.30769C0.954615 0 0.627743 0.160057 0.379282 0.421875C0.143897 0.698239 0 1.06182 0 1.45455V14.5455C0 14.9382 0.143897 15.3018 0.379282 15.5781C0.627743 15.8399 0.954615 16 1.30769 16H15.6923C16.0454 16 16.3723 15.8399 16.6207 15.5781C16.8561 15.3018 17 14.9382 17 14.5455V1.45455C17 1.06182 16.8561 0.698239 16.6207 0.421875C16.3723 0.160057 16.0454 0 15.6923 0ZM1.30769 1.45455H4.57692V14.5455H1.30769V1.45455ZM15.6923 14.5455H5.88462V1.45455H15.6923V14.5455Z" fill="#fff"></path>
                            </svg>
                        </button>
                    </div>

                    <div className="flex-1">
                        <Outlet />
                    </div>

                </div>
            </div>
        </SidebarProvider>
    );
};

export default MainLayout;