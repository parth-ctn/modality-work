import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";

const MaintenancePopup = () => {
  const { start_at, message } = useSelector(
    (state: RootState) => state.maintenance
  );

  const [isOpen, setIsOpen] = useState(true);
  const [timeLeft, setTimeLeft] = useState("00:00:00");

  // ✅ Memoize start timestamp
  const startTimestamp = useMemo(() => {
    return start_at ? new Date(start_at).getTime() : null;
  }, [start_at]);

  // ✅ Check if maintenance already started
  const isStarted = useMemo(() => {
    if (!startTimestamp) return false;
    return startTimestamp <= Date.now();
  }, [startTimestamp]);

  useEffect(() => {
    if (!startTimestamp || isStarted) return;

    const timer = setInterval(() => {
      const difference = startTimestamp - Date.now();

      if (difference <= 0) {
        setTimeLeft("00:00:00");
        clearInterval(timer);
        return;
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference / (1000 * 60)) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft(
        `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
          2,
          "0"
        )}:${String(seconds).padStart(2, "0")}`
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [startTimestamp, isStarted]);

  if (!startTimestamp || isStarted) return null;

  return (
    <>
      <div
        className={`fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[110] w-[92%] sm:w-[380px] transition-all duration-500 ease-in-out transform 
        ${isOpen
            ? "translate-y-0 opacity-100 scale-100"
            : "translate-y-20 opacity-0 scale-95 pointer-events-none"
          }`}
      >
        <div
          className="border border-white/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          style={{
            background:
              "linear-gradient(180deg, #353689 0%, #5D5FF0 100%)",
          }}
        >
          {/* Header */}
          <div className="p-3 md:p-4 border-b border-white/10 flex justify-between items-center bg-black/10">
            <div className="flex items-center gap-2 text-white/90 font-bold uppercase tracking-wider text-[10px] md:text-xs">
              Maintenance Notice
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-[32px] text-white/70 hover:text-white transition-colors p-1 bg-white/10 rounded-full cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Details */}
          <div className="p-4 md:p-5 text-left">
            <h3 className="text-white font-semibold mb-2 text-sm md:text-base">
              System Update
            </h3>

            <div className="max-h-36 overflow-y-auto pr-2 custom-scrollbar">
              <p className="text-xs md:text-sm text-white/80 leading-relaxed italic">
                {message && message.trim() !== "" ? (
                  message
                ) : (
                  <>
                    We will be going under maintenance shortly.<br />
                    Some features may become temporarily unavailable.<br />
                    Please save your work to avoid any data loss.<br /><br />
                    Thank you for your understanding.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Timer */}
          <div className="p-4 md:p-5 bg-black/10 border-t border-white/10">
            <p className="text-[9px] md:text-[10px] text-white/70 uppercase font-bold tracking-tight">
              Time Until Maintenance
            </p>
            <p className="text-lg md:text-xl font-mono font-bold text-white tracking-widest mt-1">
              {timeLeft}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default MaintenancePopup;