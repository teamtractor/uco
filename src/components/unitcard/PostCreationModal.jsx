import { CheckCircle, Printer, Camera, Clipboard } from "lucide-react";
import { printQRLabel } from "./PrintQRLabel";

export default function PostCreationModal({ unit, classes, onPrintAndContinue, onSkip }) {
  const className = classes.find(c => c.id === unit.equipment_class_id)?.name || "";
  const year = unit.year || "";
  const make = unit.make || "";
  const model = unit.model || "";

  const handlePrintAndContinue = async () => {
    await printQRLabel(unit);
    setTimeout(() => {
      onPrintAndContinue();
    }, 500);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h2 className="text-lg font-bold text-gray-900">Unit Card Created</h2>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-blue-50 rounded p-4 border border-blue-200">
            <div className="font-mono text-sm font-bold text-blue-900">
              Stock#: {unit.stock_number || "—"}
            </div>
            <div className="text-sm text-gray-700 mt-1">
              {year && `${year} `}{make} {model}
              {className && <div className="text-xs text-gray-600 mt-0.5">— {className}</div>}
            </div>
          </div>

          <div className="bg-green-50 rounded p-3 border border-green-200">
            <div className="text-xs font-semibold text-green-800">
              QR Code generated: {unit.qr_code_id || "—"}
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4" defaultChecked disabled />
              <span className="text-gray-700">Print QR sticker now</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4" defaultChecked disabled />
              <span className="text-gray-700">Take receiving photos now</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4" disabled />
              <span className="text-gray-700">Start inspection checklist now</span>
            </label>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
          >
            Skip to Dashboard
          </button>
          <button
            onClick={handlePrintAndContinue}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white rounded transition-colors"
            style={{ backgroundColor: '#C0392B' }}
          >
            <Printer className="w-4 h-4" />
            Print & Continue
          </button>
        </div>
      </div>
    </div>
  );
}