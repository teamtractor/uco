import React from "react";
// Shared input / select / textarea with consistent styling
const base = "w-full text-sm bg-white border border-gray-300 rounded px-2.5 py-1.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition";
const readonlyBase = "w-full text-sm bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5 text-gray-800 font-semibold";

export function FInput({ value, onChange, placeholder, type = "text", readOnly = false, disabled = false }) {
  if (readOnly) return <div className={readonlyBase}>{value || <span className="text-gray-400">—</span>}</div>;
  return (
    <input
      type={type}
      className={base}
      value={value ?? ""}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}

export function FSelect({ value, onChange, options, placeholder = "Select...", disabled = false }) {
  return (
    <select
      className={base}
      value={value ?? ""}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
    >
      <option value="">{placeholder}</option>
      {options.map(o => (
        <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>
          {typeof o === "string" ? o : o.label}
        </option>
      ))}
    </select>
  );
}

export function FTextarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      className={base + " resize-none"}
      value={value ?? ""}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
    />
  );
}

export function FCurrency({ value, onChange, readOnly = false }) {
  const [display, setDisplay] = React.useState(() => (value != null && value !== "") ? Number(value).toLocaleString("en-US") : "");

  React.useEffect(() => {
    setDisplay((value != null && value !== "") ? Number(value).toLocaleString("en-US") : "");
  }, [value]);

  if (readOnly) {
    return (
      <div className={readonlyBase}>
        {value != null && value !== "" ? `$${Number(value).toLocaleString("en-US")}` : <span className="text-gray-400">$0</span>}
      </div>
    );
  }

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    const num = parseFloat(raw);
    if (raw === "") {
      setDisplay("");
      onChange("");
    } else if (!isNaN(num)) {
      setDisplay(Math.floor(num).toLocaleString("en-US"));
      onChange(num);
    } else {
      setDisplay(raw);
    }
  };

  const handleBlur = () => {
    if (display !== "") {
      const num = parseFloat(display.replace(/,/g, ""));
      if (!isNaN(num)) {
        setDisplay(num.toLocaleString("en-US"));
        onChange(num);
      }
    }
  };

  return (
    <div className="relative">
      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
      <input
        type="text"
        inputMode="numeric"
        className={base + " pl-6"}
        value={display}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="0"
      />
    </div>
  );
}

export function FCheckbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={e => onChange(e.target.checked)}
        className="w-4 h-4 rounded accent-blue-600"
      />
      <span className="text-xs text-gray-700 group-hover:text-gray-900">{label}</span>
    </label>
  );
}