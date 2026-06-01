import { Check } from "lucide-react";

const STEPS = ["Serial Photos", "QR Code", "Inventory Entry", "Quick Wrench"];

export default function StepNav({ step }) {
  return (
    <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-1">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-1 shrink-0">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
            i === step ? "bg-[#0D2137] text-white" : i < step ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"
          }`}>
            {i < step ? <Check className="w-3 h-3" /> : <span>{i + 1}</span>}
            <span>{s}</span>
          </div>
          {i < STEPS.length - 1 && <div className="w-4 h-px bg-gray-300 shrink-0" />}
        </div>
      ))}
    </div>
  );
}

export { STEPS };