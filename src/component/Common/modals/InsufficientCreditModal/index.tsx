import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../../../../store/store";
import { closeInsufficientCreditModal } from "../../../../store/slices/insufficientCreditModalSlice";
import Insufficient_credit from "../../../../assets/Insufficient_credit.png";
import { SCRAPPER_URL } from "../../../../services/apiEnv";
import { RxCross2 } from "react-icons/rx";

export default function InsufficientCreditModal() {
    const dispatch = useDispatch<AppDispatch>();

    const isOpen = useSelector(
        (state: RootState) => state.insufficientCreditModal.isOpen
    );

    useEffect(() => {
        if (isOpen) {
            document.body.classList.add("overflow-hidden");
        } else {
            document.body.classList.remove("overflow-hidden");
        }

        return () => {
            document.body.classList.remove("overflow-hidden");
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleClose = () => {
        dispatch(closeInsufficientCreditModal());
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5 sm:px-0"
            onClick={handleClose}
        >
            <div
                className="relative w-full max-w-[500px] rounded-lg bg-white px:3 sm:p-5 pb-6 text-center shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="absolute top-2 right-2 flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-lg bg-[#F0F2FC] text-[#5d5fef] hover:bg-[#eaeffe] transition"
                >
                 <RxCross2/>   
                </button>

                {/* Illustration */}
                <div className="relative mx-auto mb-4 w-fit mt-6">
                    <img
                        src={Insufficient_credit}
                        alt="Insufficient Credits"
                        className="h-24 mx-auto"
                    />
                </div>

                {/* Title */}
                <h2 className="text-xl font-semibold text-gray-800">
                    Insufficient Credits
                </h2>

                {/* Description */}
                <div className="mt-5 space-y-3 text-[#585858] text-xs sm:text-md leading-[1.6]">
                    <p>
                        You don’t have enough credits to complete
                        
 this action.
                    </p>
                </div>

                {/* Buttons */}
                <div className="mt-10 flex items-center justify-center gap-6">
                    <button
                        onClick={() => {
                            dispatch(closeInsufficientCreditModal());
                            window.location.href = `${SCRAPPER_URL}/pricing-plans`;
                        }}

                        className="wm-btn wm-btn-secondary-light wm-xs-btn text-sm sm:text-md px-3 py-2 sm:px-5 sm:py-3 font-semibold bg-[#707fdd1a] text-[#5c5eec] hover:bg-[#eaedff] flex items-center justify-center gap-[5px] min-w-fit no-underline  leading-[1.5] text-center border-0 rounded-[8px] "
                    >
                        Upgrade Plan
                    </button>

                    <button
                        onClick={() => {
                            dispatch(closeInsufficientCreditModal());
                            window.location.href = `${SCRAPPER_URL}/pricing-topups`;
                        }}
                        className="sm:text-md rounded-[8px]  bg-[#5d5fef] text-xs sm:text-md px-3 py-2 sm:px-5 sm:py-3 font-semibold cursor-pointer  text-white shadow-[0_0_0_6px_rgba(99,102,241,0.2)] hover:bg-[#575af2] transition"
                    >
                        Top Up Credits
                    </button>
                </div>
            </div>
        </div>
    );
}