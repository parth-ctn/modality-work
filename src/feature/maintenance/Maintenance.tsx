import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import log from "../../assets/logos/webmap-logo-blue-full.svg";
import type { RootState } from "../../store/store";
import { FiLoader } from "react-icons/fi";

// Sub-component for the "Calendar Page" effect
const FlipUnit = ({ value, label, highlight }: { value: string, label: string, highlight?: boolean }) => {
    const [displayValue, setDisplayValue] = useState(value);
    const [prevValue, setPrevValue] = useState(value);

    useEffect(() => {
        if (value !== displayValue) {
            setPrevValue(displayValue);
            setDisplayValue(value);
        }
    }, [value, displayValue]);

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 md:w-24 md:h-24 overflow-hidden rounded-2xl bg-white shadow-lg border-b-4 border-slate-200 flex items-center justify-center">

                {/* OUTGOING NUMBER (Slides down and out) */}
                <div
                    key={`prev-${prevValue}`}
                    className={`absolute inset-0 flex items-center justify-center animate-slide-out text-3xl md:text-4xl font-black tabular-nums ${highlight ? 'text-[#4fc1ea]' : 'text-[#6435c9]'}`}
                >
                    {prevValue}
                </div>

                {/* INCOMING NUMBER (Slides down from top) */}
                <div
                    key={`curr-${displayValue}`}
                    className={`absolute inset-0 flex items-center justify-center animate-slide-in text-3xl md:text-4xl font-black tabular-nums ${highlight ? 'text-[#4fc1ea]' : 'text-[#6435c9]'}`}
                >
                    {displayValue}
                </div>

                {/* Subtle Divider Line */}
                <div className="absolute inset-0 pointer-events-none border-t border-slate-100/50 top-1/2 z-20" />
            </div>
            <span className="mt-3 text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">{label}</span>
        </div>
    );
};
const MaintenancePage = () => {
    const { end_at, message } = useSelector((state: RootState) => state.maintenance);
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        if (!end_at) return;
        const calculateTime = () => {
            const difference = new Date(end_at).getTime() - new Date().getTime();
            if (difference > 0) {
                setTimeLeft({
                    hours: Math.floor((difference / (1000 * 60 * 60))),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                });
            } else {
                setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
            }
        };
        const timer = setInterval(calculateTime, 1000);
        calculateTime();
        return () => clearInterval(timer);
    }, [end_at]);

    return (
        <div className="min-h-screen relative bg-[#f8fafc] font-sans text-slate-900 flex flex-col items-center justify-center overflow-hidden">
          
            {/* Background Decorative Gear */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-5">
                <div className="absolute -right-20 -bottom-20 w-[600px] animate-[rotation_40s_linear_infinite]">
                    <svg viewBox="0 0 645 526" fill="#6435c9"><path d="M635 184v-21l-29-4c-1-10-3-19-6-28l25-14 -8-19 -28 7c-5-8-10-16-16-24L592 58l-15-15 -23 17c-7-6-15-11-24-16l7-28 -19-8 -14 25c-9-3-18-5-28-6L472 0h-21l-4 29c-10 1-19 3-28 6L405 9l-19 8 7 28c-8 5-16 10-24 16l-23-17L331 58l17 23c-6 7-11 15-16 24l-28-7 -8 19 25 14c-3 9-5 18-6 28l-29 4v21l29 4c1 10 3 19 6 28l-25 14 8 19 28-7c5 8 10 16 16 24l-17 23 15 15 23-17c7 6 15 11 24 16l-7 28 19 8 14-25c9 3 18 5 28 6l4 29h21l4-29c10-1 19-3 28-6l14 25 19-8 -7-28c8-5 16-10 24-16l23 17 15-15 -17-23c6-7 11-15 16-24l28 7 8-19 -25-14c3-9 5-18 6-28L635 184z" /></svg>
                </div>
            </div>

            <main className="z-10 w-full max-w-3xl p-2">
                <div className="md:bg-white/80 md:backdrop-blur-2xl md:border md:border-white md:rounded-[3rem] md:shadow-[0_32px_64px_-12px_rgba(100,53,201,0.12)] overflow-hidden">
                    <div className="h-2 w-full bg-gradient-to-r from-[#4fc1ea] via-[#6435c9] to-[#4fc1ea]" />

                    <div className="p-6 md:p-10">
                        {/* Header */}
                        <div className="mb-6 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-indigo-50 border border-indigo-100">
                                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">System Performance Update</span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-slate-800 tracking-tight leading-none mb-4">
                                Under <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6435c9] to-[#4fc1ea]">Maintenance</span>
                            </h1>
                            <p className="text-lg text-slate-500 font-medium md:max-w-md">
                                We're upgrading our systems. Your experience is about to get much better.
                            </p>
                        </div>

                        {end_at ? (
                            <div className="flex gap-4 mb-10 justify-center md:justify-start">
                                <FlipUnit value={timeLeft.hours.toString().padStart(2, '0')} label="Hours" />
                                <FlipUnit value={timeLeft.minutes.toString().padStart(2, '0')} label="Mins" />
                                <FlipUnit value={timeLeft.seconds.toString().padStart(2, '0')} label="Secs" highlight />
                            </div>
                        ) : (
                            <div className="mb-10 text-center md:text-left">
                                <p className="text-lg font-semibold inline-flex items-center gap-1.5">Maintenance in Progress
                                    <span>
                                        <FiLoader size={20} className="animate-spin" />
                                    </span>
                                </p>
                            </div>
                        )}

                        {/* Admin Message Container */}
                        <div className="relative p-6 bg-slate-50/50 rounded-3xl border border-slate-100">
                            <div className="absolute -top-3 left-8 px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                System Message
                            </div>
                            <p className="text-slate-600 leading-relaxed italic text-sm md:text-base break-words max-h-[100px] overflow-auto">
                                {message || "We're currently performing scheduled maintenance. Please check back soon."}
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="z-10 mt-6 flex flex-col items-center gap-4">
                <img src={log} alt="Logo" className="h-10 grayscale opacity-50 transition-all hover:grayscale-0 hover:opacity-100" />
            </footer>
        </div>
    );
};

export default MaintenancePage;