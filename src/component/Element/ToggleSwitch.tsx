import React from "react";

interface ToggleSwitchProps {
  label?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  size?: "xs" | "sm" | "md" | "lg";
  labelClassName?: string;
  className?: string;
  disabled?: boolean;
}

const sizeMap = {
  xs: {
    container: "w-8 h-4",
    circle: "w-2.5 h-2.5 translate-x-0.5",
    circleActive: "translate-x-4",
  },
  sm: {
    container: "w-10 h-5",
    circle: "w-3.5 h-3.5 translate-x-1",
    circleActive: "translate-x-5",
  },
  md: {
    container: "w-12 h-6",
    circle: "w-4 h-4 translate-x-1",
    circleActive: "translate-x-7",
  },
  lg: {
    container: "w-14 h-7",
    circle: "w-5 h-5 translate-x-1",
    circleActive: "translate-x-8",
  },
};

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  label,
  value,
  disabled = false,
  onChange,
  size = "sm",
  className = "",
  labelClassName = "",
}) => {
  const s = sizeMap[size];

  const handleClick = () => {
    if (disabled) return;
    onChange(!value);
  };

  return (
    <div className={`flex items-center justify-start ${className}`}>
      {label && <label className={labelClassName}>{label}</label>}

      <div
        role="switch"
        aria-checked={value}
        aria-disabled={disabled}
        onClick={handleClick}
        className={`
          ${s.container}
          rounded-full flex items-center transition
          shadow-[inset_0px_6px_8px_3px_rgba(0,0,0,0.10)]
          ${value ? "!bg-primary" : "bg-gray-300"}
          ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
        `}
      >
        <div
          className={`
            ${s.circle}
            bg-white rounded-full transform transition
            shadow-[2px_1px_6px_0px_rgba(0,0,0,0.25)]
            ${value ? s.circleActive : ""}
          `}
        />
      </div>
    </div>
  );
};

export default ToggleSwitch;
