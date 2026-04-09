import { useMemo, useState } from 'react'
import SidePanel from '../sidePanel/SidePanel'
import userIcon from "../../../assets/user-avatar.png"
import { useSelector } from 'react-redux';
import { selectAuth } from '../../../store/selectors/selectAuthStatus';
import { IoEye, IoEyeOffOutline } from 'react-icons/io5';
import { selectCredits } from '../../../store/slices/creditsSlice';
import { NavLink } from 'react-router-dom';
import { getHeaderOptions } from '../../../utils/static_utils';

const SliderHeader = ({ isOpen, toggleSidebar, handleAuthClick, getCreditData }: any) => {
    const { isAuthenticated, username } = useSelector(selectAuth);
    const [isCreditShow, setIsCreditShow] = useState(false)
    const [loading, setLoading] = useState(false);
    const { modality_credits } = useSelector(selectCredits);

    const HeaderOptions = useMemo(() => getHeaderOptions(isAuthenticated), [isAuthenticated]);
    return (
        <SidePanel isOpen={isOpen} toggleSidebar={toggleSidebar} title="">

            {/* user wrapper */}
            <div className="mb-4 flex justify-between items-center gap-x-3 w-full pl-5 xsm:pl-6 pe-4 xsm:pe-5">
                {/* user-info */}
                <div className="flex gap-x-2.5 items-center">
                    <picture className="flex rounded-full overflow-hidden w-10 min-w-10 h-10 bg-white p-0.5 border border-gray-200">
                        <img src={userIcon} alt={username || ''} />
                    </picture>
                    <div className="">
                        <h5 className="text-sm text-black font-semibold leading-tight mb-0.5 text-left">{username}</h5>
                        <h6 className="text-[13px] text-neutral-500 font-medium leading-tight mb-0 text-left">@{username}</h6>
                    </div>
                </div>

                {/* logout btn */}
                <button className="grid place-items-center min-w-7 w-7 h-7 cursor-pointer bg-[#EFEEFF] rounded-full"
                    onClick={handleAuthClick}
                >
                    {isAuthenticated ? (
                        <svg width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M6 0C6.3682 0 6.66667 0.29848 6.66667 0.666667V7.33333C6.66667 7.70153 6.3682 8 6 8C5.6318 8 5.33333 7.70153 5.33333 7.33333V0.666667C5.33333 0.29848 5.6318 0 6 0ZM3.91041 2.37969C4.09477 2.69839 3.98586 3.10621 3.66715 3.29057C2.27054 4.09847 1.33333 5.60687 1.33333 7.33333C1.33333 9.91067 3.42267 12 6 12C8.57733 12 10.6667 9.91067 10.6667 7.33333C10.6667 5.60687 9.72947 4.09847 8.33287 3.29057C8.01413 3.10621 7.90527 2.69839 8.0896 2.37969C8.27393 2.06098 8.6818 1.95207 9.00047 2.13643C10.7921 3.17285 12 5.11165 12 7.33333C12 10.6471 9.31373 13.3333 6 13.3333C2.68629 13.3333 0 10.6471 0 7.33333C0 5.11165 1.20785 3.17285 2.99951 2.13643C3.31822 1.95207 3.72604 2.06098 3.91041 2.37969Z" fill="#5D5FEF" />
                        </svg>
                    ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="#5D5FEF">
                            <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                            <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                            <g id="SVGRepo_iconCarrier">
                                <g>
                                    <path fill="none" d="M0 0h24v24H0z"></path>
                                    <path
                                        d="M10 11V8l5 4-5 4v-3H1v-2h9zm-7.542 4h2.124A8.003 8.003 0 0 0 20 12 8 8 0 0 0 4.582 9H2.458C3.732 4.943 7.522 2 12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10c-4.478 0-8.268-2.943-9.542-7z">
                                    </path>
                                </g>
                            </g>
                        </svg>
                    )}
                </button>
            </div>

            {/* user-credits */}
            <div className="mx-4 xsm:mx-5 bg-indigo-200/30 rounded-[10px] py-2.5 px-4 relative">
                <div className="flex items-center gap-1 absolute right-3 top-3">
                    <div className="min-w-[18px] w-[18px] h-[18px] rounded-full grid place-items-center bg-indigo-500 cursor-pointer" onClick={() => setIsCreditShow(!isCreditShow)} >
                        {isCreditShow ?
                            <>
                                <IoEyeOffOutline className="text-white text-xs" />
                            </>
                            :
                            <>
                                <IoEye className="text-white text-xs" />
                            </>
                        }
                    </div>
                    <div className="min-w-[18px] w-[18px] h-[18px] rounded-full grid place-items-center bg-white cursor-pointer" onClick={getCreditData} >
                        <svg width="12" height="10" viewBox="0 0 11 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M0.405826 5.57478C0.527701 5.57478 0.648357 5.52035 0.727982 5.41635L0.904701 5.18682C1.16917 6.75575 2.26808 8.098 3.82808 8.63953C4.30826 8.8061 4.80104 8.88613 5.28733 8.88613C6.74333 8.88613 8.14448 8.16788 8.98339 6.90322C9.1073 6.71635 9.05611 6.46407 8.86923 6.34016C8.68155 6.21544 8.43048 6.26744 8.30576 6.45432C7.39211 7.83313 5.66026 8.4165 4.09498 7.87213C2.7962 7.42119 1.89026 6.2906 1.69689 4.9776L2.04464 5.24532C2.22298 5.38141 2.4777 5.34891 2.6142 5.17097C2.75111 4.99303 2.7182 4.73832 2.54026 4.60141C2.54026 4.60141 1.57948 3.86163 1.57704 3.86C1.37514 3.70441 1.08792 3.61707 0.905107 3.85553L0.0844818 4.92113C-0.0524244 5.09907 -0.0195181 5.35378 0.158419 5.49069C0.231951 5.54716 0.319294 5.57478 0.405826 5.57478Z" fill="black" />
                            <path d="M1.69374 2.54619C1.88021 2.67009 2.13249 2.6189 2.25721 2.43203C3.17087 1.05362 4.90433 0.470248 6.46799 1.01422C7.76677 1.46515 8.67271 2.59575 8.86608 3.90875L8.51833 3.64103C8.33999 3.50453 8.08527 3.53703 7.94877 3.71537C7.81187 3.89331 7.84477 4.14803 8.02271 4.28493C8.02271 4.28493 8.98349 5.02431 8.98593 5.02634C9.19149 5.18437 9.47221 5.27293 9.65787 5.03081L10.4785 3.96522C10.6154 3.78728 10.5825 3.53256 10.4046 3.39565C10.2266 3.25875 9.97149 3.29206 9.83499 3.47L9.65827 3.69953C9.3938 2.13059 8.2949 0.788342 6.7349 0.24681C4.8174 -0.418627 2.6984 0.295154 1.57958 1.98272C1.45568 2.17 1.50687 2.42187 1.69374 2.54619Z" fill="black" />
                        </svg>
                    </div>
                </div>

                <hr className="border-zinc-200 my-2.5 mx-0 w-full" />
                <div>
                    <h5 className="text-[13px] font-medium leading-normal text-black mb-1 select-none">Credits</h5>
                    <h6 className="bg-[#B4B5FF80] rounded-full py-1 px-3 text-xs font-semibold leading-none text-indigo-500 mb-0 w-fit min-h-6">
                        <span
                            hidden={!isCreditShow}
                            className={`inline-block pt-0.5 ${loading
                                ? "h-4 w-10 rounded bg-gray-200 relative overflow-hidden before:content-[''] before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-gray-100 before:to-transparent before:animate-[translate-x-full_1.5s_linear_infinite]"
                                : ""
                                }`}
                        >
                            {!loading && modality_credits}
                        </span>
                        <span hidden={isCreditShow} className="inline-block pt-1 select-none">****</span>
                    </h6>
                    <span className="px-4 rounded-3 credit-shimmer hidden" >&nbsp;</span>
                </div>
            </div>


            {/* old credit ui accordion */}
            {/* user-credits-wrapper /  accordion-view */}
            {/* <div className="border border-neutral-200 bg-[linear-gradient(180deg,#F1F3FC_0%,#F1F3FC_100%)] py-3 px-2 rounded-2xl my-4">
                    <div className="flex items-center justify-start gap-x-2 border border-gray-200 rounded-lg bg-white py-3 ps-2.5 pe-8 relative overflow-hidden cursor-pointer" onClick={() => setUserCreditAccordion(!userCreditAccordion)}>
                        <picture className="min-w-7 w-7 h-7 aspect-square bg-white grid">
                            <img src={userIcon} className="rounded-full w-full h-full aspect-square object-contain" alt="guest user" />
                        </picture>
                        <h4 className="text-base font-semibold text-black mb-0 truncate max-w-32 leading-tight">{username}</h4>
                        <div className={`absolute bottom-0 right-0 rounded-tl-xs bg-indigo-50 min-w-[22px] w-[22px] h-[22px] grid place-items-center cursor-pointer transition duration-300 ease-in-out`}>
                            <RiArrowDownSLine className={`text-primary text-xl transition duration-300 ease-in-out ${userCreditAccordion && 'rotate-180'}`} />
                        </div>
                    </div>
                    <div className={`relative overflow-hidden transition-[max-height,opacity,padding] duration-[400ms] ease-[cubic-bezier(0.4_0_0.2_1)] ${userCreditAccordion ? 'max-h-[300px] opacity-100 pt-2.5' : 'opacity-0 max-h-0'}`} >
                        <div className="flex items-center gap-1 absolute right-0 top-3">
                            <div className="min-w-[22px] w-[22px] h-[22px] rounded-full grid place-items-center bg-indigo-500 cursor-pointer" onClick={() => setIsCreditShow(!isCreditShow)} >
                                {isCreditShow ?
                                    <>
                                        <IoEyeOutline className="text-white text-sm" />
                                    </>
                                    :
                                    <>
                                        <IoEyeOffOutline className="text-white text-sm" />
                                    </>
                                }
                            </div>
                            <div className="min-w-[22px] w-[22px] h-[22px] rounded-full grid place-items-center bg-white cursor-pointer" onClick={getCreditData} >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M7.44509 2.77858C7.41141 2.65558 7.40486 2.52696 7.42685 2.39975C7.46426 2.18321 7.58024 1.99146 7.75048 1.85817L9.06281 0.833464C9.44351 0.536482 9.99398 0.6043 10.291 0.98453C10.5879 1.36523 10.5206 1.9157 10.1399 2.21268L10.11 2.23606C12.0803 3.22569 13.4338 5.2648 13.4338 7.61821C13.4338 10.4038 11.5369 12.7501 8.966 13.4353C8.49925 13.5597 8.01987 13.2819 7.89546 12.8152C7.77106 12.3484 8.04887 11.869 8.51515 11.7446C10.3391 11.2587 11.6837 9.59419 11.6837 7.61821C11.6837 6.05005 10.8368 4.67786 9.5754 3.93564C9.69045 4.39537 9.41686 4.86587 8.95712 4.99168C8.4913 5.11889 8.01006 4.84435 7.88284 4.37854L7.44509 2.77858Z" fill="#B0B1F7" />
                                    <path fillRule="evenodd" clipRule="evenodd" d="M5.38812 1.94978C5.84271 1.78702 6.34406 2.02414 6.50635 2.47873C6.66911 2.93332 6.432 3.43468 5.97741 3.59744C4.32694 4.18766 3.14462 5.76657 3.14462 7.61908C3.14462 9.59506 4.48922 11.2596 6.3132 11.7455C6.77948 11.8699 7.0573 12.3493 6.93289 12.816C6.80849 13.2828 6.32911 13.5606 5.86235 13.4362C3.29148 12.751 1.39453 10.4046 1.39453 7.61908C1.39453 5.00752 3.06137 2.78226 5.38812 1.94978Z" fill="#5D5FEF" />
                                </svg>
                            </div>
                        </div>
                        <div>
                            <h5 className="text-xs font-medium leading-normal text-slate-500 mb-2 select-none">Scan Credits</h5>
                            <h6 className="bg-indigo-200 rounded-full py-1 px-4 text-sm font-semibold leading-none text-indigo-500 mb-0 w-fit min-h-7" >
                                <span
                                    hidden={!isCreditShow}
                                    className={`inline-block pt-0.5 ${loading
                                        ? "h-4 w-10 rounded bg-gray-200 relative overflow-hidden before:content-[''] before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-gray-100 before:to-transparent before:animate-[translate-x-full_1.5s_linear_infinite]"
                                        : ""
                                        }`}
                                >
                                    {!loading && scan_credits}
                                </span>

                                <span hidden={isCreditShow} className="inline-block pt-1 select-none">****</span>
                            </h6>
                            <span className="px-4 rounded-3 credit-shimmer hidden" >&nbsp;</span>
                        </div>
                        <hr className="border-zinc-200 my-2.5 mx-0 w-full" />
                        <div>
                            <h5 className="text-xs font-medium leading-normal text-slate-500 mb-2 select-none">RAG Credits</h5>
                            <h6 className="bg-indigo-200 rounded-full py-1 px-4 text-sm font-semibold leading-none text-indigo-500 mb-0 w-fit min-h-7">
                                <span
                                    hidden={!isCreditShow}
                                    className={`inline-block pt-0.5 ${loading
                                        ? "h-4 w-10 rounded bg-gray-200 relative overflow-hidden before:content-[''] before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-gray-100 before:to-transparent before:animate-[translate-x-full_1.5s_linear_infinite]"
                                        : ""
                                        }`}
                                >
                                    {!loading && modality_credits}
                                </span>
                                <span hidden={isCreditShow} className="inline-block pt-1 select-none">****</span>
                            </h6>
                            <span className="px-4 rounded-3 credit-shimmer hidden" >&nbsp;</span>
                        </div>
                    </div>
                </div> */}

            <nav className="w-full">
                {/* <div className="mb-3"> */}
                {/*  *ngIf="!isLogin" (click)="onSignInOut()"*/}
                {/* <a className="flex items-center justify-center text-center py-2 px-6 rounded-lg text-sm transition duration-200 ease-in-out border-none text-white bg-primary font-semibold no-underline w-full cursor-pointer" >                                        {isAuthenticated ? "Sign out" : "Sign In"}
                        </a> */}
                {/* *ngIf="isLogin" (click)="onSignInOut(true)" */}
                {/* <a className="flex items-center justify-center text-center py-2 px-6 rounded-lg text-sm transition duration-200 ease-in-out border-none text-white bg-primary font-semibold no-underline w-full cursor-pointer" >Signout</a> */}
                {/* </div> */}
                <ul className="w-full flex flex-col mt-2">
                    {HeaderOptions.map((ele) => {
                        return (
                            <li>
                                <NavLink to={ele.url} className={`bg-white border-b-[1px] border-b-neutral-200 group px-5 xsm:px-6 py-4 w-full flex items-center gap-x-2 no-underline leading-normal text-[13px] relative ${ele.selected ? 'text-primary border-primary cursor-auto font-semibold' : 'text-zinc-800 border-transparent hover:border-primary hover:text-primary cursor-pointer font-medium'}`}>
                                    {ele.icon}
                                    <span className="leading-none text-inherit font-inherit">{ele.name}</span>
                                    <span className={`absolute left-0.5 top-1/2 -translate-1/2 w-1 min-w-1 h-8 ${ele.selected ? 'bg-primary' : 'bg-transparent'}`}></span>
                                </NavLink>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </SidePanel>
    )
}

export default SliderHeader