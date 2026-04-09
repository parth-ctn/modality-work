const RadioButton = ({
  label,
  value,
  checked,
  onChange,
  disabled = false
}: {
  label: string;
  value: string;
  disabled?: boolean;
  checked: boolean;
  onChange: (value: string) => void;
}) => {
  const id = `radio-${value}`;

  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        disabled={disabled}
        type="radio"
        checked={checked}
        onChange={() => onChange(value)}
        className="w-4 lg:w-5 h-4 lg:h-5 cursor-pointer rounded-full border border-[#737791] accent-primary disabled:cursor-not-allowed"
      />

      {/* Only this text label is clickable */}
      <label
        htmlFor={id}
        style={{ cursor: disabled ? "not-allowed" : "pointer" }}
        className="text-xs lg:text-sm select-none text-[#737791] font-medium">{label}</label>
    </div>
  );
};

export default RadioButton;
