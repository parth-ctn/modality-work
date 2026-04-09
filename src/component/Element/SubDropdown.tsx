import { useState, useRef, useEffect } from "react";
import {
  MdOutlineArrowDropDown,
  MdOutlineArrowDropUp,
  MdChevronRight,
} from "react-icons/md";

interface MenuGroup {
  label: string;
  icon: React.ReactNode;
  children: string[];
}

interface SelectObj {
  label: string;
  value: string;
}

interface Props {
  disabled?: boolean;
  menu: MenuGroup[];
  selected?: string;
  onSelect?: (obj: SelectObj) => void;
  btnClass?: string;
}

export default function SubDropdown({
  menu,
  selected,
  onSelect,
  disabled = false,
  btnClass = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [submenuSide, setSubmenuSide] = useState<"left" | "right">("right");

  const dropdownRef = useRef<HTMLDivElement>(null);

  const closeAll = () => {
    setOpen(false);
    setActiveMenu(null);
  };

  // Close outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        closeAll();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (disabled) return;

    if (!open && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceRight = window.innerWidth - rect.right;

      setOpenUpward(spaceBelow < 300);
      setSubmenuSide(spaceRight < 250 ? "left" : "right");
    }

    setOpen((prev) => !prev);
    setActiveMenu(null);
  };

  return (
    <div ref={dropdownRef} className="relative inline-block w-full md:w-fit">
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        className={`flex items-center justify-between gap-2 bg-white border border-gray-200 shadow-sm transition-all hover:bg-gray-50 active:scale-95 ${
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        } ${btnClass}`}
      >
        <span className="text-sm font-medium truncate max-w-[120px]">
          {selected || "Select"}
        </span>
        {open ? (
          <MdOutlineArrowDropUp size={20} />
        ) : (
          <MdOutlineArrowDropDown size={20} />
        )}
      </button>

      {/* Main menu */}
      {open && (
        <div
          className={`absolute z-[9999] min-w-[200px] bg-white border border-gray-200 rounded-xl shadow-xl py-2 ${
            openUpward ? "bottom-full mb-2" : "top-full mt-2"
          } left-0`}
        >
          {menu.map((group, index) => {
            const hasSub = group.children?.length > 0;
            const isActive = activeMenu === index;

            return (
              <div key={group.label} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (hasSub) {
                      setActiveMenu(isActive ? null : index);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg opacity-70">{group.icon}</span>
                    <span className="font-medium">{group.label}</span>
                  </div>

                  {hasSub && (
                    <MdChevronRight
                      className={`transition-transform ${
                        isActive ? "rotate-90" : ""
                      }`}
                    />
                  )}
                </button>

                {/* Submenu */}
                {hasSub && isActive && (
                  <div
                    className={`absolute top-0 z-[10000] min-w-[180px] bg-white border border-gray-200 rounded-xl shadow-2xl py-2 ${
                      submenuSide === "left"
                        ? "right-full mr-1"
                        : "left-full ml-1"
                    } max-h-[180px] overflow-auto`}
                  >
                    <div className="px-4 py-1 mb-1 text-[10px] uppercase tracking-widest text-gray-400 font-bold">
                      {group.label}
                    </div>

                    {group.children.map((child) => (
                      <button
                        key={child}
                        type="button"
                        onClick={() => {
                          onSelect?.({
                            label: group.label,
                            value: child,
                          });
                          closeAll();
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        {child}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}