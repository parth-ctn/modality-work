import React, { useState, type ReactNode,  } from "react";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";

interface AccordionItem {
  title: string;
  icon?: ReactNode;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  defaultIndex?: number;
  className?: string;
}

const Accordion: React.FC<AccordionProps> = ({ items, defaultIndex = -1, className }) => {
  const [activeIndex, setActiveIndex] = useState<number>(defaultIndex);

  const handleToggle = (index: number) => {
    setActiveIndex(prev => (prev === index ? -1 : index));
  };

  return (
    <div className={`w-full space-y-2 ${className}`}>
      {items.map((item, index) => (
        <div key={index}>
          {/* Accordion Header */}
          <div className={`flex items-center justify-between gap-4 py-2 px-3 w-full bg-[#f1f3ff] cursor-pointer ${
              activeIndex === index ? "rounded-t-lg bg-primary" : "rounded-lg"
            }`} onClick={() => handleToggle(index)} >
            <div className="flex items-center gap-2">
              {item.icon && <div className="bg-white min-w-6 w-6 h-6 grid place-items-center rounded-sm">{item.icon}</div>}
              <span className={`text-sm font-medium ${activeIndex === index ? "text-white" : "text-black"}`}>{item.title}</span>
            </div>
            <MdOutlineKeyboardArrowDown
              className={`text-xl min-w-5 transition-[rotate] duration-150 ${
                activeIndex === index ? "rotate-0 text-white" : "-rotate-90 text-black"
              }`}
            />
          </div>

          {/* Accordion Body */}
          <div className={`w-full rounded-b-lg border-t-0 border bg-white transition duration-150 no-scrollbar ${
              activeIndex === index ? "px-4 py-3 overflow-y-auto min-h-24 max-h-64 h-full border-gray-200" : "overflow-hidden h-0 border-transparent" }`}>
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Accordion;
