// FieldGroup renders a labeled field pair (label + input/value)
export default function FieldGroup({ label, children, span = 1 }) {
  const colSpan = {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
  }[span] || "col-span-1";

  return (
    <div className={colSpan}>
      <label className="block text-xs font-medium mb-0.5" style={{ color: '#6B7280' }}>
        {label}
      </label>
      {children}
    </div>
  );
}