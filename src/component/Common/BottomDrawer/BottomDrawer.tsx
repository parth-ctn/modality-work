import React, { useEffect } from "react";

type BottomDrawerProps = {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    height?: string; // e.g. "70vh"
    drawerClass?: string;
};

const BottomDrawer: React.FC<BottomDrawerProps> = ({
    isOpen,
    onClose,
    children,
    height = "75vh",
    drawerClass = ""
}) => {
    // Lock body scroll
    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300
          ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                className={`fixed bottom-0 left-0 right-0 z-50
          transform transition-transform duration-300 ease-[cubic-bezier(.4,0,.2,1)] rounded-t-[20px] shadow-[0_-4px_20px_#00000026] max-w-full w-full sm:w-[75%] mx-auto overflow-auto
          ${isOpen ? "translate-y-0" : "translate-y-full"} ${drawerClass}`}
                onClick={(e) => e.stopPropagation()} // 👈 prevents close on inside click
                style={{maxHeight: height}}
            >
                {/* Content */}
                <div className="h-full overflow-y-auto p-[20px]">
                    {children}
                </div>
            </div>
        </>
    );
};

export default BottomDrawer;
 