import React, { useEffect, useState, useCallback, useMemo } from "react";
import PricingCard from "./Card";
import { CMSApi } from "../../../../services/apiService";
import { getActivePlanList, planList } from "../../../../services/apiEndPoint";
import type { AllPlan, BillingType, PricingModalProps } from "../../../../lib/types/SubscriptionPlan";
import PricingCardSkeleton from "./Card/PricingCardSkeleton";
import { useDispatch, useSelector } from "react-redux";
import { selectAuth } from "../../../../store/selectors/selectAuthStatus";
import BottomDrawer from "../../BottomDrawer/BottomDrawer";
import { closePlanUi } from "../../../../store/slices/planUiSlice";
import { ALLOW_TOKEN_SET_MANUALLY, SCRAPPER_URL } from "../../../../services/apiEnv";

const MENU_ITEMS = [
    {
        id: "scan_module",
        title: "Scan",
        subtitle: "Speaks like a human.",
        icon: ({ size = 18, color = "#5D5FEF", ...props }) => {
            return (
                <svg
                    width={size}
                    height={size}
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    {...props}
                >
                    <g clipPath="url(#clip0)">
                        <path
                            d="M3.375 17.4375H14.625C15.3708 17.4372 16.0861 17.1408 16.6134 16.6134C17.1408 16.0861 17.4372 15.3708 17.4375 14.625V3.375C17.4372 2.62916 17.1408 1.91395 16.6134 1.38656C16.0861 0.859171 15.3708 0.562768 14.625 0.5625H3.375C2.62916 0.562768 1.91395 0.859171 1.38656 1.38656C0.859171 1.91395 0.562768 2.62916 0.5625 3.375V14.625C0.562768 15.3708 0.859171 16.0861 1.38656 16.6134C1.91395 17.1408 2.62916 17.4372 3.375 17.4375ZM10.125 2.8125H13.5C13.7217 2.8122 13.9413 2.85565 14.1461 2.94035C14.351 3.02505 14.5371 3.14934 14.6939 3.3061C14.8507 3.46285 14.9749 3.649 15.0596 3.85387C15.1444 4.05874 15.1878 4.27831 15.1875 4.5V7.875C15.1875 8.02418 15.1282 8.16726 15.0227 8.27275C14.9173 8.37824 14.7742 8.4375 14.625 8.4375C14.4758 8.4375 14.3327 8.37824 14.2273 8.27275C14.1218 8.16726 14.0625 8.02418 14.0625 7.875V4.5C14.0632 4.42593 14.0492 4.35245 14.0212 4.28387C13.9932 4.21529 13.9518 4.15299 13.8994 4.10061C13.847 4.04823 13.7847 4.00682 13.7161 3.97882C13.6475 3.95081 13.5741 3.93676 13.5 3.9375H10.125C9.97582 3.9375 9.83274 3.87824 9.72725 3.77275C9.62176 3.66726 9.5625 3.52418 9.5625 3.375C9.5625 3.22582 9.62176 3.08274 9.72725 2.97725C9.83274 2.87176 9.97582 2.8125 10.125 2.8125ZM2.8125 10.125C2.8125 9.97582 2.87176 9.83274 2.97725 9.72725C3.08274 9.62176 3.22582 9.5625 3.375 9.5625C3.52418 9.5625 3.66726 9.62176 3.77275 9.72725C3.87824 9.83274 3.9375 9.97582 3.9375 10.125V13.5C3.93676 13.5741 3.95081 13.6475 3.97882 13.7161C4.00682 13.7847 4.04823 13.847 4.10061 13.8994C4.15299 13.9518 4.21529 13.9932 4.28387 14.0212C4.35245 14.0492 4.42593 14.0632 4.5 14.0625H7.875C8.02418 14.0625 8.16726 14.1218 8.27275 14.2273C8.37824 14.3327 8.4375 14.4758 8.4375 14.625C8.4375 14.7742 8.37824 14.9173 8.27275 15.0227C8.16726 15.1282 8.02418 15.1875 7.875 15.1875H4.5C4.27831 15.1878 4.05874 15.1444 3.85387 15.0596C3.649 14.9749 3.46285 14.8507 3.3061 14.6939C3.14934 14.5371 3.02505 14.351 2.94035 14.1461C2.85565 13.9413 2.8122 13.7217 2.8125 13.5V10.125Z"
                            fill={color}
                        />
                    </g>

                    <defs>
                        <clipPath id="clip0">
                            <rect width="18" height="18" />
                        </clipPath>
                    </defs>
                </svg>
            );
        }
    },

    {
        id: "docsity_module",
        title: "Docsity",
        subtitle: "Speaks like a human.",
        icon: ({ width = 18, height = 18, color = "#5D5FEF", ...props }) => {
            return (
                <svg
                    width={width}
                    height={height}
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    {...props} // extra props like className, onClick, etc.
                >
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M15.8106 18H2.18945V0H10.691L15.8105 4.63198V18H15.8106ZM4.11992 7.63696V7.63727C4.12001 7.7811 4.17721 7.919 4.27893 8.02067C4.38066 8.12235 4.51859 8.17947 4.66241 8.17949L9.82595 8.1798C9.96913 8.17865 10.106 8.12097 10.2069 8.01932C10.3077 7.91767 10.3643 7.78029 10.3643 7.63712C10.3643 7.49394 10.3077 7.35656 10.2069 7.25491C10.106 7.15326 9.96913 7.09558 9.82595 7.09443L4.66231 7.09478C4.59109 7.09473 4.52055 7.10872 4.45474 7.13595C4.38893 7.16318 4.32912 7.20311 4.27875 7.25346C4.22838 7.30381 4.18843 7.3636 4.16117 7.4294C4.13392 7.49521 4.1199 7.56573 4.11992 7.63696ZM4.66231 9.73828V9.73881C4.59073 9.73823 4.51974 9.75183 4.45345 9.77883C4.38715 9.80582 4.32685 9.84567 4.27604 9.89608C4.22522 9.94649 4.18488 10.0065 4.15736 10.0725C4.12983 10.1386 4.11566 10.2095 4.11566 10.2811C4.11566 10.3527 4.12983 10.4235 4.15736 10.4896C4.18488 10.5557 4.22522 10.6157 4.27604 10.6661C4.32685 10.7165 4.38715 10.7563 4.45345 10.7833C4.51974 10.8103 4.59073 10.8239 4.66231 10.8233L12.5524 10.8237C12.6956 10.8226 12.8325 10.7649 12.9334 10.6632C13.0342 10.5616 13.0908 10.4242 13.0908 10.281C13.0908 10.1378 13.0342 10.0004 12.9334 9.89878C12.8325 9.79712 12.6956 9.73943 12.5524 9.73828H4.66231ZM13.0949 12.9251C13.0949 12.8538 13.0809 12.7833 13.0536 12.7175C13.0264 12.6517 12.9865 12.5918 12.9361 12.5415C12.8857 12.4911 12.8259 12.4511 12.7601 12.4238C12.6943 12.3966 12.6237 12.3826 12.5525 12.3826H4.66231C4.59074 12.382 4.51976 12.3956 4.45347 12.4226C4.38719 12.4496 4.3269 12.4894 4.27609 12.5398C4.22527 12.5902 4.18494 12.6502 4.15742 12.7163C4.1299 12.7823 4.11573 12.8532 4.11573 12.9248C4.11573 12.9963 4.1299 13.0672 4.15742 13.1333C4.18494 13.1993 4.22527 13.2593 4.27609 13.3097C4.3269 13.3601 4.38719 13.4 4.45347 13.4269C4.51976 13.4539 4.59074 13.4675 4.66231 13.467L12.5524 13.4675C12.6963 13.4674 12.8342 13.4102 12.9359 13.3085C13.0376 13.2068 13.0948 13.0689 13.0949 12.925V12.9251ZM13.0949 15.5682C13.0948 15.4244 13.0376 15.2864 12.936 15.1847C12.8343 15.083 12.6963 15.0258 12.5525 15.0256H4.66231C4.51844 15.0256 4.38046 15.0828 4.27873 15.1845C4.177 15.2863 4.11985 15.4242 4.11985 15.5681C4.11985 15.712 4.177 15.8499 4.27873 15.9517C4.38046 16.0534 4.51844 16.1106 4.66231 16.1106H12.5524C12.6237 16.1106 12.6942 16.0965 12.76 16.0693C12.8258 16.042 12.8857 16.0021 12.936 15.9517C12.9864 15.9013 13.0264 15.8415 13.0536 15.7757C13.0809 15.7099 13.0949 15.6393 13.0949 15.5681V15.5682Z"
                        fill={color}
                    />
                </svg>
            );
        }
    },

    {
        id: "modality_module",
        title: "Modality",
        subtitle: "Speaks like a human.",
        icon: ({ width = 18, height = 18, color = "#5D5FEF", ...props }) => {
            return (
                <svg
                    width={width}
                    height={height}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    {...props}
                >
                    <path
                        fillRule="evenodd"
                        fill={color}
                        d="M11,2 C15.9705627,2 20,6.02943725 20,11 C20,13.124779 19.2636898,15.0775836 18.0323074,16.6171757 L21.7071068,20.2928932 C22.0976311,20.6834175 22.0976311,21.3165825 21.7071068,21.7071068 C21.3466228,22.0675907 20.7793918,22.0953203 20.3871006,21.7902954 L20.2928932,21.7071068 L16.6171757,18.0323074 C15.0775836,19.2636898 13.124779,20 11,20 C6.02943725,20 2,15.9705627 2,11 C2,6.02943725 6.02943725,2 11,2 Z M11,4 C7.13400675,4 4,7.13400675 4,11 C4,14.8659932 7.13400675,18 11,18 C14.8659932,18 18,14.8659932 18,11 C18,7.13400675 14.8659932,4 11,4 Z"
                    />
                </svg>
            );
        }
    },

    {
        id: "searchit_module",
        title: "Searchit",
        subtitle: "Speaks like a human.",
        icon: ({ width = 18, height = 18, color = "#5D5FEF", ...props }) => {
            return (
                <svg  width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path  d="M3.2002 0C1.43446 0.00172679 0.00014296 1.43311 0 3.19922V12.7998C0.00179927 14.5645 1.43547 15.9973 3.2002 15.999H12.8008C14.5668 15.9988 15.9982 14.5654 16 12.7998V3.19922C15.9999 1.43218 14.5678 0.000216265 12.8008 0H3.2002ZM10.9648 8.70605C12.0406 8.70611 12.9131 9.57855 12.9131 10.6543C12.9124 11.0593 12.7874 11.4376 12.5752 11.749C12.5851 11.7571 12.5952 11.7652 12.6045 11.7744L13.0977 12.2676C13.242 12.412 13.2421 12.6466 13.0977 12.791C12.953 12.9321 12.7176 12.9343 12.5742 12.791L12.0811 12.2979C12.0719 12.2887 12.0656 12.2765 12.0576 12.2666C11.7466 12.4769 11.3684 12.6025 10.9648 12.6025C9.89154 12.6008 9.01829 11.7276 9.0166 10.6543C9.0166 9.57956 9.8905 8.70775 10.9648 8.70605ZM7.90918 2.29297C10.8352 2.29314 13.2097 4.66868 13.21 7.59473C13.2082 7.7975 13.043 7.96387 12.8398 7.96387C12.6383 7.96195 12.4724 7.79632 12.4707 7.59473C12.4707 7.21183 12.423 6.83787 12.334 6.48242C12.3008 6.48104 12.2644 6.47777 12.2314 6.4668C11.6274 6.26522 11.0104 6.10786 10.3896 5.99316C10.4491 6.52385 10.4805 7.05949 10.4805 7.59277C10.4787 7.79556 10.3135 7.96191 10.1104 7.96191C9.9088 7.95999 9.74293 7.79438 9.74121 7.59277C9.74119 7.01963 9.70415 6.44391 9.63184 5.87402C8.48981 5.72905 7.33145 5.72887 6.18945 5.87402C6.04495 7.01458 6.04458 8.17198 6.18945 9.3125C6.76014 9.38513 7.33716 9.42272 7.91113 9.42285C8.11499 9.42309 8.27994 9.58816 8.28027 9.79199C8.2787 9.99477 8.11421 10.1619 7.91113 10.1621C7.37731 10.162 6.84071 10.1302 6.30957 10.0703C6.42433 10.6912 6.57957 11.309 6.78125 11.9131C6.79229 11.9468 6.79768 11.9838 6.79883 12.0186C7.15351 12.1075 7.52713 12.156 7.90918 12.1562C8.11303 12.1564 8.27788 12.3216 8.27832 12.5254C8.27674 12.7282 8.11232 12.8953 7.90918 12.8955C4.98538 12.8938 2.60917 10.5185 2.60742 7.59473C2.60767 4.66965 4.98446 2.29472 7.90918 2.29297ZM10.9648 9.44629C10.299 9.44798 9.75684 9.98808 9.75684 10.6543C9.75853 11.3191 10.3001 11.8606 10.9648 11.8623C11.631 11.8623 12.1712 11.3201 12.1729 10.6543C12.1729 9.98707 11.6321 9.44634 10.9648 9.44629ZM3.83398 9.6416C4.27416 10.5152 4.98798 11.2294 5.86133 11.6699C5.88193 11.6656 5.90593 11.6619 5.92773 11.6611C5.76289 11.1022 5.63452 10.5329 5.53906 9.96191C4.96869 9.8661 4.40013 9.7373 3.8418 9.57324C3.84114 9.59558 3.83836 9.62053 3.83398 9.6416ZM5.43066 5.99316C4.81062 6.10791 4.19314 6.26535 3.58984 6.4668C3.55632 6.47742 3.51882 6.48128 3.48535 6.48242C3.39651 6.83748 3.34769 7.21229 3.34766 7.59473C3.34793 7.97623 3.39671 8.34987 3.48535 8.7041C3.5195 8.70535 3.55562 8.71088 3.58887 8.72168C4.19269 8.92226 4.81005 9.07767 5.43066 9.19238C5.31179 8.13033 5.31213 7.05524 5.43066 5.99316ZM5.87109 3.51465C4.9676 3.96817 4.23156 4.71427 3.79395 5.62695C4.36765 5.45557 4.95257 5.31983 5.53906 5.22168C5.63437 4.65127 5.76313 4.08094 5.92773 3.52246C5.9092 3.52168 5.88877 3.51783 5.87109 3.51465ZM9.87891 3.47949C10.0492 4.05265 10.1842 4.63567 10.2822 5.22168C10.8685 5.31966 11.4519 5.45483 12.0254 5.62598C11.576 4.68919 10.8157 3.92895 9.87891 3.47949ZM7.90918 3.0332C7.52721 3.03348 7.15345 3.08205 6.79883 3.1709C6.79721 3.2038 6.79186 3.23957 6.78125 3.27148C6.5798 3.8754 6.42418 4.49458 6.30957 5.11523C7.3728 4.99621 8.44847 4.9954 9.51172 5.11426C9.39705 4.49295 9.24075 3.87501 9.04004 3.27051C9.02947 3.23846 9.02596 3.20311 9.02441 3.1709C8.66819 3.08146 8.29298 3.03323 7.90918 3.0332Z" fill="#5D5FEF"></path></svg>
            );
        }
    },
];

// Desktop
const Sidebar = React.memo(({ menuItems, active, handleSetActive }: any) => (
    <aside className="w-[218px] bg-[#FEFEFE] border-r border-gray-200 py-8 hidden xl:block">
        <ul className="flex flex-col gap-2 pl-4">
            {menuItems.map((item: any) => {
                const isActive = active === item.id;
                return (
                    <li key={item.id} onClick={() => handleSetActive(item.id)}
                        className={`group flex items-center p-3 cursor-pointer rounded-l-full transition-all duration-200 hover:bg-[#E5E7EB] ${isActive ? "bg-white border border-r-0 border-gray-200 shadow-[4px_4px_36px_#0000000d]" : "hover:bg-[#E5E7EB] border border-transparent"}`}>
                        <div className={`w-8 h-8 flex items-center justify-center rounded-full mr-3 transition ${isActive ? "text-white bg-[#5d5fef]" : "text-[#5d5fef] group-hover:text-white"}`}>
                            {item.icon && <item.icon color={isActive ? "white" : "#5d5fef"} />}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                            <p className="text-xs text-gray-500">{item.subtitle}</p>
                        </div>
                    </li>
                );
            })}
        </ul>
    </aside>
));

// Mobile
const DropDown = ({ active, hamburgerOnClick }: { active: string, hamburgerOnClick: () => void; }) => {
    const option = MENU_ITEMS.find((ele) => ele.id == active)
    return (
        <>
            <div className="m-4 block xl:hidden">
                <div className="flex items-center justify-between w-full px-[15px] py-[10px] bg-[#FEFEFE] border border-[rgba(213,213,213,0.5)] rounded-[10px] mb-[15px] cursor-pointer shadow-[4px_4px_36px_#0000001a]">
                    <div className="flex items-center gap-3">
                        <span className="w-8 h-8 flex items-center justify-center rounded-full mr-3 transition bg-[#5d5fef] text-white">
                            {option?.icon && <option.icon color="white" />}
                        </span>

                        <div className="flex flex-col leading-tight">
                            <div className="font-medium">
                                {option?.title}
                            </div>
                            <div className="text-xs text-gray-500">
                                {option?.subtitle}
                            </div>
                        </div>
                    </div>

                    <div className="border border-[#CECECE] rounded-[6px] w-8 h-8 flex items-center justify-center">
                        <span className="flex items-center" onClick={hamburgerOnClick}>
                            <svg
                                width="14"
                                height="11"
                                viewBox="0 0 14 11"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path d="M13.125 0H0.875C0.392 0 0 0.392 0 0.875C0 1.358 0.392 1.75 0.875 1.75H13.125C13.608 1.75 14 1.358 14 0.875C14 0.392 13.608 0 13.125 0Z" fill="#5D5FEF" />
                                <path d="M13.125 4.375H0.875C0.392 4.375 0 4.767 0 5.25C0 5.733 0.392 6.125 0.875 6.125H13.125C13.608 6.125 14 5.733 14 5.25C14 4.767 13.608 4.375 13.125 4.375Z" fill="#5D5FEF" />
                                <path d="M13.125 8.75H0.875C0.392 8.75 0 9.142 0 9.625C0 10.108 0.392 10.5 0.875 10.5H13.125C13.608 10.5 14 10.108 14 9.625C14 9.142 13.608 8.75 13.125 8.75Z" fill="#5D5FEF" />
                            </svg>
                        </span>

                    </div>
                </div>
            </div>
        </>
    )
}

const Header = React.memo(({ username }: { username: string }) => (
    <div className="border-b border-[#D8D8D8] px-5 pb-4 py-6">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">Hi {username} 👋</h1>
        <p className="text-sm text-[#585858] leading-relaxed">
            So glad to see you here. To get started please choose the right plan
            as per your need. You can also get started for Free for a Trial First.
        </p>
    </div>
));

const BillingToggle = React.memo(({ billing, handleToggleBilling }: any) => (
    <div className="flex items-center justify-center sm:justify-between p-1 px-5 lg:px-5 lg:pt-7 pb-3">
        <div className="flex items-center  gap-3 text-[13px]">
            <span className={billing === "monthly" ? "font-semibold" : "text-gray-800"}>Monthly</span>
            <button onClick={handleToggleBilling} className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition ${billing === "yearly" ? "bg-[#D1D5DC]" : "bg-[#3C3C3C]"}`}>
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${billing === "yearly" ? "translate-x-5" : "translate-x-0"}`} />
            </button>
            <span className={billing === "yearly" ? "font-semibold" : "text-gray-800"}>Yearly</span>
        </div>
    </div>
));

const PricingModal: React.FC<PricingModalProps> = ({ isOpen = true }) => {
    const [billing, setBilling] = useState<BillingType>("monthly");
    const [active, setActive] = useState<string>("modality_module");
    const [allPlan, setAllPlan] = useState<AllPlan>({});
    const [isLoading, setIsLoading] = useState(false)
    const [activePlanList, setActivePlanList] = useState([])
    const [isDrawer, setIsDrawer] = useState(false)
    const { username } = useSelector(selectAuth)
    const dispatch = useDispatch();

    const onClose = () => {
        dispatch(closePlanUi())
        window.location.href = `${SCRAPPER_URL}/pricing-plans`;
    }

    // Fetch plans
    const fetchPlan = useCallback(async () => {
        try {
            setIsLoading(true)
            const res = await CMSApi.get(planList);
            setAllPlan(res.data);
        } catch (err) {
            console.error("Failed to fetch plans", err);
        } finally {
            setIsLoading(false)
        }
    }, []);

    const fetchActivePlanList = useCallback(async (module_name = "") => {
        try {
            const params = {
                module_name: module_name,
                status: "active"
            }
            const res = await CMSApi.get(getActivePlanList, params)
            setActivePlanList(res.data.results)

        } catch (error) {

        }
    }, [])

    useEffect(() => {
        if (!ALLOW_TOKEN_SET_MANUALLY) {

            fetchPlan();
            fetchActivePlanList(active)
        }
    }, [fetchPlan, fetchActivePlanList]);

    const handleToggleBilling = useCallback(() =>
        setBilling(prev => prev === "yearly" ? "monthly" : "yearly"),
        []);

    const handleSetActive = useCallback((id: string) => {
        setActive(id)
        fetchActivePlanList(id)
    }, []);


    // Logic For Plan 
    const activePlans = useMemo(() =>
        allPlan?.[active]?.[billing] || [],
        [allPlan, active, billing]);

    const activeSubscription: any = activePlanList?.find((ele: any) => ele.type === "subscription");

    const activeBenchmark: any = activePlans
        ?.find((ele: any) => ele.plan_name === activeSubscription?.name)
        ?.prices?.find((p: any) => p.is_benchmark)?.price;

    if (!isOpen) return null;


    return (
        <>
            <div className="fixed inset-0 bg-[#1c1b4a]/20 backdrop-blur-[3px] flex items-start xl:items-center justify-center p-3 xl:p-6 z-50 overflow-y-auto">

                <div className="bg-white w-full max-w-[500px] my-5 lg:max-w-[800px] xl:max-w-[1140px] rounded-2xl overflow-hidden shadow-2xl relative">
                    {/* Close */}
                    <button onClick={onClose} className="absolute right-4 top-4 bg-[#DDD6FE] p-2.25 rounded-md text-[#5d5fef] hover:bg-[#cec4fe] cursor-pointer">
                        <svg
                            width={9}
                            height={9}
                            viewBox="0 0 10 10"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M5.51765 4.66295L9.14884 1.03153C9.38448 0.7959 9.38448 0.413576 9.14884 0.177057C8.91321 -0.0594614 8.53089 -0.0585764 8.29437 0.177057L4.66295 3.80825L1.03153 0.177057C0.7959 -0.0585764 0.413576 -0.0585764 0.177057 0.177057C-0.0594614 0.412691 -0.0585764 0.795015 0.177057 1.03153L3.80825 4.66295L0.177057 8.29437C-0.0585764 8.53 -0.0585764 8.91232 0.177057 9.14884C0.294764 9.26677 0.449862 9.32562 0.603853 9.32562C0.75873 9.32562 0.912943 9.26677 1.03065 9.14884L4.66295 5.51765L8.29437 9.14884C8.41207 9.26677 8.56717 9.32562 8.72116 9.32562C8.87515 9.32562 9.03025 9.26677 9.14796 9.14884C9.38359 8.91321 9.38359 8.53089 9.14796 8.29437L5.51765 4.66295Z"
                                fill={"#5D5FEF"}
                            />
                        </svg>
                    </button>

                    <div className="flex bg-white overflow-auto" >
                        <Sidebar menuItems={MENU_ITEMS} active={active} handleSetActive={handleSetActive} />
                        <main className="flex-1">
                            <Header username={username || ""} />
                            <DropDown active={active} hamburgerOnClick={() => setIsDrawer(true)} />
                            <BillingToggle billing={billing} handleToggleBilling={handleToggleBilling} />

                            <div className="p-2 md:px-5 md:pb-10">
                                <div hidden={isLoading} className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
                                    {activePlans.map((plan: any) => {
                                        const benchmark = plan.prices?.find((p: any) => p.is_benchmark);

                                        const benchmarkPrice = benchmark?.price ?? 0;
                                        const currency = benchmark?.currency ?? "";

                                        // 🚫 Disable when DOWNGRADING
                                        const disabled = Boolean(benchmarkPrice <= activeBenchmark);

                                        return (
                                            <PricingCard
                                                key={plan.plan_id}
                                                title={plan.plan_name}
                                                price={benchmarkPrice}
                                                period={billing}
                                                credits={plan.credits}
                                                plan_id={plan.plan_id}
                                                currency={currency}
                                                disabled={disabled}
                                            />
                                        );
                                    })}
                                </div>

                                <div hidden={!isLoading} className="grid gap-3 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
                                    <PricingCardSkeleton />
                                    <PricingCardSkeleton />
                                    <PricingCardSkeleton />
                                    <PricingCardSkeleton />
                                </div>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
            <BottomDrawer
                height="75vh"
                isOpen={isDrawer}
                onClose={() => setIsDrawer(false)}
                drawerClass="bg-[#EFF0F3]"
            >
                <h2 className="mb-3 text-lg text-center font-semibold">
                    Individual Products
                </h2>

                <div className="flex justify-center mb-4 lg:mb-5">
                    <div className="h-1 w-10 rounded-full bg-[#5D5FEF]" />
                </div>

                <ul className="flex flex-col gap-2">
                    {MENU_ITEMS.map((item: any) => {
                        const isActive = active === item.id;

                        return (
                            <li
                                key={item.id}
                                onClick={() => {
                                    handleSetActive(item.id);
                                    setIsDrawer(false);
                                }}
                                className={`group flex items-center cursor-pointer  transition-all duration-200 border border-gray-300/50 rounded-[40px] p-2 hover:bg-[#5D5FEF]
            ${isActive
                                        ? "bg-white shadow-sm border border-white"
                                        : ""
                                    }`}
                            >
                                <div
                                    className={`w-8 h-8 flex items-center justify-center rounded-full mr-3 transition
              ${isActive
                                            ? "bg-[#5d5fef] text-white"
                                            : "bg-[#efeeffa1] text-[#5d5fef] group-hover:bg-white group-hover:text-white"
                                        }`}
                                >
                                    {item.icon && <item.icon color={isActive ? "white" : " #5d5fef"} />}
                                </div>

                                <div className="flex flex-col leading-tight ">
                                    <p className="text-sm font-semibold text-gray-900 group-hover:text-white transition-colors duration-100">
                                        {item.title}
                                    </p>
                                    <p className="text-xs text-gray-500 group-hover:text-gray-200 transition-colors duration-100">
                                        {item.subtitle}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </BottomDrawer>
        </>
    );
};

export default PricingModal;