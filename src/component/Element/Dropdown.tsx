import React from "react";
import { IoMdArrowDropdown } from "react-icons/io";

interface DropdownProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  className?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  // label,
  value,
  onChange,
  options,
  className = "",
}) => {
  return (
    <div className={`w-full text-inherit group-hover:text-inherit text-sm font-inherit relative ${className}`}>
      {/* {label && <label className="font-medium">{label}</label>} */}

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 rounded-lg appearance-none cursor-pointer [background-image:none] border border-gray-300 focus:border-[#6567F0] outline-none transition" >
        {options.map((opt) => (
          <option className="text-inherit group-hover:text-inherit text-sm font-inherit cursor-pointer" key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}

      </select>
      <IoMdArrowDropdown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
    </div>
  );
};

export default Dropdown;
