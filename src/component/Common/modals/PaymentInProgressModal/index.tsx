import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../../store/store";
import { closePaymentInProgressModal } from "../../../../store/slices/PaymentInProgressModalSlice";
import subscriptionProgress from "../../../../assets/subscription.svg"
import { SCRAPPER_URL } from "../../../../services/apiEnv";
import { RxCross2 } from "react-icons/rx";

const PaymentInProgressModal = () => {
    const isOpen = useSelector((state: RootState) => state.paymentInProgressModal.isOpen);
    const dispatch = useDispatch();

    if (!isOpen) return null;

    const handleClose = () => {
        dispatch(closePaymentInProgressModal());
        window.location.href = `${SCRAPPER_URL}/workspace/billing-details?active=usage`
    };

    const handleRedirect = () => {
        dispatch(closePaymentInProgressModal());
        window.location.href = `${SCRAPPER_URL}/workspace/billing-details?active=usage`
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-5 sm:px-0">
            <div className="w-full max-w-[500px] bg-white rounded-lg shadow-xl">
                {/* Header */}
                <div className="flex justify-end pr-3 pt-3 pl-4">
                    <button
                        onClick={handleClose}
                        className=" flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-md bg-[#f0f3fc] text-[#5d5fef] hover:bg-[#eaeffe] transition"
                    >
                        <RxCross2 />
                    </button>
                </div>

                {/* Body */}
                <div className="text-center px-6 pb-8">
                    <img
                        src={subscriptionProgress}
                        alt="subscriptionProgress"
                        className="w-30 h-30 mx-auto mb-4"
                    />

                    <h5 className="text-[17px] font-semibold mb-4 max-w-[220px] mx-auto">
                        Subscription is in Progress
                    </h5>

                    {/* <p className="text-gray-600 text-sm mb-1">
                        Your subscription is in progress.
                    </p> */}

                    <p className="text-[14px] max-w-[330px] leading-[1.6] text-[#585858] mx-auto">
                        This usually takes a moment. You’ll receive a confirmation email
                        shortly.
                    </p>
                </div>

                <div className="flex items-center justify-center gap-3 sm:gap-6 mb-6">
                    <button
                        onClick={handleRedirect}
                        className="wm-btn wm-btn-secondary-light wm-xs-btn text-sm sm:text-md px-3 py-2 sm:px-5 sm:py-3 font-semibold bg-[#707fdd1a] text-[#5c5eec] hover:bg-[#eaedff] flex items-center justify-center gap-[5px] min-w-fit no-underline  leading-[1.5] text-center border-0 rounded-[8px] "
                    >
                        Return to Dashboard
                    </button>

                    <a
                        href="https://scrapper.blockverse.tech/contact-us"
                        target="_blank"
                        rel="noopener noreferrer"
                        >
                        <span
                            className="text-xs sm:text-md px-3 py-2 sm:px-5 font-semibold bg-[#5d5fef] hover:bg-[#575af2] text-white flex items-center justify-center gap-[5px] min-w-fit no-underline leading-[1.5] text-center border-0 rounded-[8px] outline-none relative overflow-hidden cursor-pointer transition-all duration-200 ease-in-out"
                        >
                            Contact us
                        </span>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default PaymentInProgressModal;