import React, { useEffect, type ReactNode } from "react";
import { IoMdClose } from "react-icons/io";
import { setHeaderZIndex } from "../../../store/slices/headerZIndexSlice";
import { useDispatch } from "react-redux";

interface SidePanelProps {
    title: string;
    isOpen: boolean;
    toggleSidebar: () => void;
    children?: ReactNode;
    className?: string;
}

const SidePanel: React.FC<SidePanelProps> = ({
    title,
    isOpen,
    toggleSidebar,
    children,
    className = "max-w-[300px] w-4/5 sm:w-1/2 lg:w-1/3",
}) => {

    const dispatch = useDispatch()

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
            dispatch(setHeaderZIndex(false))
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    return (
        <div>
            {isOpen && (
                <div className="fixed inset-0 bg-[rgba(0,0,0,0.3137254902)] bg-opacity-40 transition-opacity duration-700 z-10" onClick={toggleSidebar} />
            )}
            <div className={`fixed top-0 right-0 h-full bg-white z-20 transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"} ${className}`}>
                {/* Header */}
                {/* <div className="px-3 py-2.5 flex justify-between items-center border-slate-500 border-b-2">
                    <h2 className="text-base md:text-xl font-medium m-0 w-[90%]">{title}</h2>
                    <IoClose
                        size={25}
                        className="text-gray-500 hover:text-gray-700 cursor-pointer text-2xl hover:bg-gray-100 hover:rounded-md"
                        onClick={toggleSidebar}
                    />
                </div> */}
                {
                    isOpen && <div className="min-w-7 w-7 h-7 bg-white grid place-items-center rounded-md absolute -left-3.5 top-6 z-[2] cursor-pointer border border-black/20" onClick={toggleSidebar}>
                        <IoMdClose className="text-primary text-sm" />
                    </div>
                }

                {/* Content */}
                <div className="py-[22px] overflow-y-auto scrollbar-thin" title={title} >
                    {isOpen && children}
                </div>
            </div>
        </div>
    );
};

export default SidePanel;
