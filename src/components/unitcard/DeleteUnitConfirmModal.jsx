import { useState } from "react";
import { Trash2, AlertCircle } from "lucide-react";

export default function DeleteUnitConfirmModal({ unit, onConfirm, onCancel }) {
  const [inputValue, setInputValue] = useState("");

  const handleConfirm = async () => {
    await onConfirm();
    setInputValue("");
  };

  const isMatched = inputValue === (unit.stock_number || "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Delete Unit Card?</h2>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          This will permanently delete <strong>Stock# {unit.stock_number}</strong> — {unit.year} {unit.make} {unit.model} and all associated data including photos, scan history, and inspection records. This cannot be undone.
        </p>

        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-700 mb-2">
            Type the stock number to confirm:
          </label>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={unit.stock_number || "Stock number"}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!isMatched}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-red-600 rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}