import React, { useEffect, useMemo, useRef, useState } from 'react'
import { formatDateTime } from '../../../../services/formatDate';
import { useDispatch, useSelector } from 'react-redux';
import { addMessage, selectChatSession } from '../../../../store/slices/chatSessionSlice';
import { filterImagesBySize, formatCodeBlockInHTML, isRtlLanguage, mapValidSources, MathText } from '../../../../utils/helper';
import api from '../../../../services/apiService';
import { eventStrem } from '../../../../services/apiEndPoint';
import { selectFingerprint } from '../../../../store/selectors/selectFingerprint';
import { IoCheckmark } from 'react-icons/io5';
import { useMultiSocketSession } from '../../../../hooks/useMultiSocketSession';
import { openWarningModal } from '../../../../store/slices/warningModalSlice';
import { allowMultiple, errorMessageModal } from '../../../../utils/static_utils';
import { selectAllSessions, setShowInstantLoader } from '../../../../store/slices/multiSocketSlice';
import useCheckCredits from '../../../../hooks/useCheckCredits';
import { toast } from 'react-toastify';
import { setLearnMoreText } from '../../../../store/slices/learnMoreSlice';
import ask from "../../../../assets/ask-icon.svg"
import { fetchMetaInfo, GET_FAV_ICON } from '../../../../services/apiEnv';
import fallbackImg from "../../../../assets/dummy.png";

declare global {
    interface Window {
        __SOURCES__?: any[];
    }
}

const AgentResponse = ({ ele }: any) => {
    const isTouchDevice = () => "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const [accordionOpen, setAccordionOpen] = useState(false);
    const { messageList, chatSessionUUID } = useSelector(selectChatSession);
    const dispatch = useDispatch()
    const { visitorId } = useSelector(selectFingerprint);
    const contentRef = useRef<HTMLDivElement>(null);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const activeSessionCount = useSelector(selectAllSessions)
    const { checkCredits } = useCheckCredits();

    const popupRef = useRef<HTMLDivElement>(null);
    const savedRangeRef = useRef<Range | null>(null);
    const selectedTextRef = useRef<string | null>(null);

    const {
        isOngoing,
        showInstantLoader,
        sendSocketMessage
    } = useMultiSocketSession(chatSessionUUID || "", {
        autoConnect: true,
        setAsActive: true,
    });

    // ✅ Memoize the formatted HTML to prevent re-processing on every render
    const formattedHtml = useMemo(() => {
        window.__SOURCES__ = ele?.references || [];
        return formatCodeBlockInHTML(ele.md_response || "");
    }, [ele.md_response]);

    const allowToNewConnection = activeSessionCount.filter((s) => s.isConnected).length <= allowMultiple;

    // ✅ Use event delegation on the container for copy buttons
    useEffect(() => {
        const currentElement = contentRef.current;
        if (!currentElement) return;

        const handleClick = async (e: Event) => {
            const target = e.target as HTMLElement;

            // Find if the clicked element or its parent is the copy button
            const button = target.closest('.code-copy-btn') as HTMLButtonElement;

            if (!button) return;

            e.preventDefault();
            e.stopPropagation();

            const preElement = button.parentElement as HTMLPreElement;
            const codeElement = preElement?.querySelector('code');
            const codeText = codeElement?.textContent || '';

            try {
                await navigator.clipboard.writeText(codeText);

                // Show "Copied!" feedback
                button.innerHTML = `
                                    <svg class="check-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                    <span class="copy-text">Copied!</span>
                                    `;
                button.classList.add('copied');

                // Reset after 2 seconds
                setTimeout(() => {
                    button.innerHTML = `
                                            <svg class="copy-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                            </svg>
                                            <span class="copy-text">Copy</span>
                                        `;
                    button.classList.remove('copied');
                }, 2000);
            } catch (err) {
                console.error('❌ Failed to copy code:', err);
            }
        };

        // Add event listener to the container, not individual buttons
        currentElement.addEventListener('click', handleClick, true);

        return () => {
            currentElement.removeEventListener('click', handleClick, true);
        };
    }, [formattedHtml]);

    const rtl = isRtlLanguage(formattedHtml);

    const sendSuggestionMessage = async (question: string) => {
        if (!checkCredits()) return;
        try {

            const formattedDate = new Date().toLocaleString();
            dispatch(addMessage([...messageList,
            {
                isTemporary: true,
                question: question,
                created_at: formatDateTime(formattedDate)
            }]))

            setAccordionOpen(false)

            // Show INstant Loader
            if (chatSessionUUID) {
                dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: true }));
            }

            const payload = {
                message: question,
                llm_client: "chatgpt",
                model: "gpt-4o-mini",
                stream: true,
                question_type: "standard",
                is_suggestion: true
            };

            if (chatSessionUUID) {
                sendSocketMessage(chatSessionUUID, payload);
            }

        } catch (error) {

        } finally {
            if (chatSessionUUID) {
                dispatch(setShowInstantLoader({ chatId: chatSessionUUID, value: false }));
            }
        }
    }

    const CopyBtn = async (index: number, question: string) => {
        try {
            // Copy text to clipboard
            await navigator.clipboard.writeText(question);

            // Show check icon
            setCopiedIndex(index);

            // Reset after 2 seconds
            setTimeout(() => {
                setCopiedIndex(null)
                setAccordionOpen(false)
            }, 500);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const [combinedImages, setCombinedImages] = useState<any[]>([]);

    useEffect(() => {
        let rawImages = [
            ...(ele?.related_images?.map((item: any, index: number) => ({
                image: item,
                imgsrc: item,
                source: "related",
                alt: `img${index + 1}`,
                title: ""
            })) || []),

            ...(ele?.organic_images?.map((item: any, index: number) => ({
                ...item,
                imgsrc: item?.image,
                source: "organic",
                alt: `img${index + 1}`,
                title: item?.title
            })) || []),
        ].filter((img) => img?.imgsrc);

        async function run() {
            const filtered = await filterImagesBySize(rawImages);
            setCombinedImages(filtered); // works now!
        }

        run();
    }, [ele]);


    /* ------------------------------
    TEXT SELECTION HANDLER
    -------------------------------*/

    useEffect(() => {

        const container = contentRef.current;
        const popup = popupRef.current; // ✅ CHANGED: grab popup ref
        if (!container || !popup) return;

        // ✅ CHANGED: show/hide via direct DOM — no setState, no re-render
        const showPopup = (x: number, y: number) => {
            popup.style.display = 'flex';
            popup.style.top = y + 'px';
            popup.style.left = x + 'px';
        };

        const hidePopup = () => {
            popup.style.display = 'none';
            selectedTextRef.current = null;
            savedRangeRef.current = null;
        };

        const handleMouseUp = () => {

            const selection = window.getSelection();
            if (!selection || selection.rangeCount === 0) { hidePopup(); return; }

            const text = selection.toString().trim();
            if (!text) { hidePopup(); return; }

            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            const popupWidth = 160;
            const popupHeight = 40;
            const margin = 8;

            let x = rect.left + rect.width / 2 - popupWidth / 2;
            let y = rect.top - popupHeight - margin;

            const viewportWidth = window.innerWidth;

            if (x + popupWidth > viewportWidth) {
                x = viewportWidth - popupWidth - margin;
            }

            if (x < margin) {
                x = margin;
            }

            if (y < margin) {
                y = rect.bottom + window.scrollY + margin;
            }

            const startInside = container.contains(range.startContainer);
            const endInside = container.contains(range.endContainer);

            if (!startInside || !endInside) return;

            // ✅ CHANGED: refs instead of setState — zero re-render, selection highlight stays
            savedRangeRef.current = range.cloneRange();
            selectedTextRef.current = text;

            showPopup(x, y);

        };

        container.addEventListener("mouseup", handleMouseUp);

        return () => container.removeEventListener("mouseup", handleMouseUp);

    }, [formattedHtml]);

    useEffect(() => {
        const handleMouseDown = (e: MouseEvent) => {
            // ✅ CHANGED: match new class name 'selection-popup'
            if (!(e.target as HTMLElement).closest('.selection-popup')) {
                if (popupRef.current) popupRef.current.style.display = 'none';
                selectedTextRef.current = null;
                savedRangeRef.current = null;
            }
        };
        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, []);

    /* ------------------------------
       LEARN MORE CLICK
    -------------------------------*/

    const handleLearnMore = () => {

        // ✅ CHANGED: read from ref instead of state
        const text = selectedTextRef.current;
        if (!text) return;

        dispatch(setLearnMoreText({ text, referenceUuid: ele.session_history_uuid }));

        if (popupRef.current) popupRef.current.style.display = 'none';
        selectedTextRef.current = null;
        savedRangeRef.current = null;

        window.getSelection()?.removeAllRanges();
    };

    // Show Citation POp
    function showPopover(target: HTMLElement, sources: any[]) {
        if (!sources.length) return;

        removePopover();
        const pop = document.createElement("div");
        if (!isTouchDevice()) {
            pop.addEventListener("mouseleave", removePopover);
        }

        pop.querySelector(".close-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            removePopover();
        });

        pop.className = "citation-popover";

        let currentIndex = 0;
        const isMultiple = sources.length > 1;

        pop.innerHTML = `
                    <!-- Header -->
                    <div class="bg-white rounded-t-lg px-1.5 py-1 flex items-center gap-2 text-[12px] text-gray-500 border-b border-gray-200">
                        ${isMultiple ? `
                        <button class="prev rounded p-1 cursor-pointer hover:bg-gray-100 transition">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </button>

                        <span class="counter font-medium text-gray-600">
                            1/${sources.length}
                        </span>

                        <button class="next rounded p-1 cursor-pointer hover:bg-gray-100 transition">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </button>
                        ` : ""}

                        <!-- Right side: favicon + domain + count -->
                        <div class="ml-auto flex items-center gap-2">
                            
                            <!-- favicon -->
                        <div class="ml-auto flex items-center gap-2">

                        <!-- Favicons group -->
                        <div class="flex -space-x-2">
                            ${sources.slice(0, 3).map((src, i) => `
                                <div class="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm">
                                <img 
                        src="${src.favicon || `${GET_FAV_ICON}${src.domain}`}" 
                        class="w-4 h-4 object-contain"
                        onerror="
                            this.onerror=null;
                            if(!this.dataset.retry){
                                this.dataset.retry='1';
                                this.src='${GET_FAV_ICON}${src.domain}';
                            } else {
                                this.src='${fallbackImg}';
                            }
                        "
                    />
                                </div>
                            `).join("")}
                        </div>

                        <!-- count -->
                        <span class="text-gray-400 text-[12px]">
                            ${sources.length} ${sources.length === 1 ? "source" : "sources"}
                        </span>
                        <button class="close-btn ml-2 block lg:hidden text-gray-500">✕</button>
                    </div>

                        
                        </div>
                    </div>

                    <!-- Source Card -->
                    <div class="bg-gray-200 rounded-b-lg p-1">
                        ${sources.map((src, i) => `
                            <a href="${src.url}" target="_blank"
                            class="source-card block rounded-lg transition-all duration-150
                            hover:bg-gray-50 ${i === 0 ? "active" : ""}"
                            data-index="${i}">

                                <!-- Top Row: favicon + domain -->
                                <div class="flex items-center gap-2 text-[12px] text-gray-500 mb-1">

                        <!-- 3D favicon container -->
                        <div class="w-7 h-7 rounded-full 
                                    
                                    flex items-center justify-center 
                                    overflow-hidden transition-all duration-200
                                    shadow-[0_4px_10px_rgba(0,0,0,0.2),inset_0_1px_2px_rgba(255,255,255,0.9)]
                                    -translate-y-[1px]">

                            <!-- subtle glossy layer -->
                            <div class="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white/40 pointer-events-none"></div>

                            <img 
                                src="${src.favicon || `${GET_FAV_ICON}${src.domain}`}" 
                                class="w-full object-cover relative z-10"
                                onerror="
                                    this.onerror=null;
                                    if(!this.dataset.retry){
                                        this.dataset.retry='1';
                                        this.src='${GET_FAV_ICON}${src.domain}';
                                    } else {
                                        this.src='${fallbackImg}';
                                    }
                                "
                            />
                        </div>
                                    <span class="font-medium text-gray-600">
                                        ${src.domain || ""}
                                    </span>
                                </div>

                                <!-- Title -->
                                <div class="text-[14px] font-semibold text-gray-900 leading-snug line-clamp-2">
                                    ${src.title || ""}
                                </div>

                                <!-- Description -->
                                ${src.description ? `
                                    <div class="text-[13px] text-gray-600 mt-1 line-clamp-3 leading-snug">
                                        ${src.description}
                                    </div>
                                ` : ""}
                            </a>
                        `).join("")}
                    </div>
                    `;

        document.body.appendChild(pop);

        const rect = target.getBoundingClientRect();
        pop.style.top = `${rect.bottom + window.scrollY + 8}px`;
        const popWidth = 300; // or measure dynamically
        let left = rect.left + window.scrollX;

        if (left + popWidth > window.innerWidth) {
            left = window.innerWidth - popWidth - 10;
        }

        pop.style.left = `${Math.max(10, left)}px`;

        if (isMultiple) {
            const cards = pop.querySelectorAll(".source-card");
            const counter = pop.querySelector(".counter");

            function updateView(index: number) {
                cards.forEach((c: any) => c.classList.remove("active"));
                cards[index].classList.add("active");
                if (counter) counter.textContent = `${index + 1}/${cards.length}`;
            }

            pop.querySelector(".prev")?.addEventListener("pointerdown", (e) => {
                e.stopPropagation();
                currentIndex = (currentIndex - 1 + cards.length) % cards.length;
                updateView(currentIndex);
            });

            pop.querySelector(".next")?.addEventListener("pointerdown", (e) => {
                e.stopPropagation();
                currentIndex = (currentIndex + 1) % cards.length;
                updateView(currentIndex);
            });

            pop.querySelectorAll("a").forEach((link: any) => {
                link.addEventListener("pointerdown", (e: any) => {
                    e.stopPropagation(); // ✅ prevents outsideHandler
                });
            });
        }

        // close on outside click
        setTimeout(() => {
            const outsideHandler = (e: any) => {
                const target = e.target as HTMLElement;

                if (target.closest(".citation-group")) return;

                // allow links inside popover
                const link = target.closest("a");
                if (link && pop.contains(link)) return;

                // ignore clicks inside popover
                if (pop.contains(target)) return;

                removePopover();
                document.removeEventListener("pointerdown", outsideHandler);
            };

            document.addEventListener("pointerdown", outsideHandler);
        }, 0);
    }

    function removePopover() {
        document.querySelectorAll(".citation-popover").forEach(el => el.remove());
    }

    useEffect(() => {
        let activeTrigger: HTMLElement | null = null;
        let activePopover: HTMLElement | null = null;
        let closeTimeout: any = null;

        const isTouchDevice =
            "ontouchstart" in window || navigator.maxTouchPoints > 0;

        function clearClose() {
            if (closeTimeout) {
                clearTimeout(closeTimeout);
                closeTimeout = null;
            }
        }

        function scheduleClose() {
            clearClose();
            closeTimeout = setTimeout(() => {
                removePopover();
                activeTrigger = null;
                activePopover = null;
            }, 200);
        }

        // =========================
        // 🖱️ DESKTOP (HOVER)
        // =========================
        function handleMouseOver(e: any) {
            const target = e.target as HTMLElement;
            const trigger = target.closest(".citation-group") as HTMLElement | null;
            const popover = target.closest(".citation-popover") as HTMLElement | null;

            if (trigger) {
                clearClose();

                if (activeTrigger === trigger && activePopover) return;

                const mappedSources = JSON.parse(
                    decodeURIComponent(trigger.getAttribute("data-sources") || "[]")
                );

                if (!mappedSources.length) return;

                removePopover();
                showPopover(trigger, mappedSources);

                activeTrigger = trigger;
                activePopover = document.querySelector(".citation-popover");
                return;
            }

            if (popover) {
                clearClose();
            }
        }

        function handleMouseOut(e: any) {
            const related = e.relatedTarget as HTMLElement;

            if (
                related?.closest(".citation-group") ||
                related?.closest(".citation-popover")
            ) {
                return;
            }

            scheduleClose();
        }

        // =========================
        // 📱 MOBILE (CLICK)
        // =========================
        function handleClick(e: any) {
            const target = e.target as HTMLElement;

            const trigger = target.closest(".citation-group") as HTMLElement | null;
            const insidePopover = target.closest(".citation-popover");

            // ✅ NEW: ignore ALL clicks inside popover
            if (insidePopover) {
                const link = target.closest("a");

                if (link) {
                    // ✅ allow navigation, don't interfere
                    return;
                }

                return;
            }

            if (trigger) {
                e.stopPropagation();

                if (activeTrigger === trigger) {
                    removePopover();
                    activeTrigger = null;
                    activePopover = null;
                    return;
                }

                const mappedSources = JSON.parse(
                    decodeURIComponent(trigger.getAttribute("data-sources") || "[]")
                );

                if (!mappedSources.length) return;

                removePopover();
                showPopover(trigger, mappedSources);

                activeTrigger = trigger;
                activePopover = document.querySelector(".citation-popover");
                return;
            }

            // outside click
            removePopover();
            activeTrigger = null;
            activePopover = null;
        }

        // =========================
        // 🎯 EVENT BINDING
        // =========================
        // ✅ Always allow click (desktop + mobile)
        document.addEventListener("pointerdown", handleClick);

        // ✅ Only desktop gets hover
        if (!isTouchDevice) {
            document.addEventListener("pointerover", handleMouseOver);
            document.addEventListener("pointerout", handleMouseOut);
        }

        // =========================
        // 🧹 CLEANUP
        // =========================
        return () => {
            // document.removeEventListener("click", handleClick);
            document.removeEventListener("pointerdown", handleClick);
            document.removeEventListener("pointerover", handleMouseOver);
            document.removeEventListener("pointerout", handleMouseOut);
        };
    }, []);

    return (
        <>
            <div className="message max-w-full">
                <div className='w-full'>
                    <div className="message-body w-full">
                        {/* <ImageSectionInChat label='' images={combinedImages} initialCount={4} /> */}
                        <div className={`message-desc w-full ${rtl ? "rtl" : "ltr"}`}
                        >
                            <div dir={rtl ? "rtl" : "ltr"}
                                ref={contentRef}
                                id={ele.session_history_uuid}
                                style={{ padding: ele.follow_up_snippet ? "10px" : "10PX" }}
                                className='message-response-socket'
                                dangerouslySetInnerHTML={{
                                    // __html: ele.html_response || "",
                                    __html: formattedHtml,
                                }}
                            >
                            </div>
                        </div>

                        {/* ✅ CHANGED: always in DOM, shown/hidden via ref — zero re-renders         */}
                        {/* ✅ CHANGED: onMouseDown preventDefault stops browser clearing selection  */}
                        {/* ✅ CHANGED: className uses 'selection-popup' instead of 'popup'          */}
                        <div
                            ref={popupRef}
                            className="selection-popup items-center gap-2 cursor-pointer fixed z-[1] 
                                        px-[15px] py-[10px] border-2 border-[#ddd] 
                                      bg-[#f5f5f5] text-black font-medium 
                                        rounded-[10px] text-[13px] shadow-2xl"
                            style={{ display: 'none' }}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={handleLearnMore}
                        >
                            <img src={ask} alt="ask-icon" />
                            Learn more
                        </div>

                        {/* suggestion question accordion */}
                        {ele?.suggestion_questions?.length > 0 &&
                            (
                                <div className="ref-accordion mt-0">
                                    {/* <div> */}
                                    {/* accordion header */}
                                    <div className={`accordion-header ${accordionOpen ? 'active' : ''}`} typeof='button' onClick={() => setAccordionOpen(!accordionOpen)}>
                                        <h4 className="heading mb-0">Suggested Questions</h4>
                                        <div className="seprator-line"></div>
                                        <span className="icon">
                                            <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" className="transition duration-200 ease-[cubic-bezier(0.4_0_0.2_1)] text-lg text-primary " height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0V0z"></path><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"></path></svg>
                                            {/* <MdKeyboardArrowDown className={`transition duration-200 ease-[cubic-bezier(0.4_0_0.2_1)] text-lg text-primary ${accordionOpen ? '-rotate-180' : ''}`} /> */}
                                        </span>
                                    </div>
                                    {/* accordion body */}
                                    <div className={`accordion-body ${accordionOpen ? 'open' : ''}`}>
                                        <div className={`content-inner`}>
                                            {ele?.suggestion_questions?.map((ele: any, index: number) => {
                                                return (
                                                    < div key={index} className="suggestion-item !cursor-default">
                                                        <div style={{ cursor: (isOngoing || showInstantLoader) ? "not-allowed" : "pointer" }}
                                                            onClick={() => {
                                                                if (!isOngoing && !showInstantLoader) {
                                                                    if (allowToNewConnection) {
                                                                        sendSuggestionMessage(ele);
                                                                    } else {
                                                                        dispatch(openWarningModal(errorMessageModal));
                                                                    }
                                                                }
                                                            }}
                                                        >
                                                            <MathText text={ele} />

                                                        </div>
                                                        <button disabled={(isOngoing || showInstantLoader)} style={{ cursor: (isOngoing || showInstantLoader) ? "not-allowed" : "pointer" }} className="arrow-icon" onClick={() => CopyBtn(index, ele)}>
                                                            {copiedIndex === index ? (
                                                                <IoCheckmark
                                                                    className="text-sm text-primary scale-[1.1] transition-all duration-300 ease-in-out"
                                                                />
                                                            ) : (
                                                                // <GoCopy
                                                                //     color='#5D5FEF'
                                                                //     className="transition-all duration-200 ease-in-out hover:scale-[1.1]"
                                                                // />
                                                                <svg width="9" height="9" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.5469 3.75H2.34375C2.15727 3.75 1.97843 3.82408 1.84657 3.95594C1.7147 4.0878 1.64062 4.26664 1.64062 4.45312V12.6562C1.64062 12.8427 1.7147 13.0216 1.84657 13.1534C1.97843 13.2853 2.15727 13.3594 2.34375 13.3594H10.5469C10.7334 13.3594 10.9122 13.2853 11.0441 13.1534C11.1759 13.0216 11.25 12.8427 11.25 12.6562V4.45312C11.25 4.26664 11.1759 4.0878 11.0441 3.95594C10.9122 3.82408 10.7334 3.75 10.5469 3.75ZM9.84375 11.9531H3.04688V5.15625H9.84375V11.9531ZM13.3594 2.34375V10.5469C13.3594 10.7334 13.2853 10.9122 13.1534 11.0441C13.0216 11.1759 12.8427 11.25 12.6562 11.25C12.4698 11.25 12.2909 11.1759 12.1591 11.0441C12.0272 10.9122 11.9531 10.7334 11.9531 10.5469V3.04688H4.45312C4.26664 3.04688 4.0878 2.9728 3.95594 2.84093C3.82408 2.70907 3.75 2.53023 3.75 2.34375C3.75 2.15727 3.82408 1.97843 3.95594 1.84657C4.0878 1.7147 4.26664 1.64063 4.45312 1.64062H12.6562C12.8427 1.64062 13.0216 1.7147 13.1534 1.84657C13.2853 1.97843 13.3594 2.15727 13.3594 2.34375Z" fill="#5D5FEF"></path></svg>)}
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}
                    </div>
                    <div hidden={!ele.created_at} className="flex gap-2 ms-3 ms-sm-2">
                        <span className="font-semibold text-xs text-black">Response</span>
                        <span className="text-xs font-normal text-zinc-600">{ele.created_at}</span>
                    </div>
                    <div hidden={ele.created_at} className="flex items-center gap-2 px-4 py-3">
                        <span className="text-sm text-gray-500">Generating response</span>
                        <div className="flex gap-1">
                            <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></span>
                        </div>
                    </div>
                </div >
            </div >
        </>
    )
}

export default React.memo(AgentResponse);