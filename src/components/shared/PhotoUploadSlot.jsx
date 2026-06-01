import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, X } from "lucide-react";

export default function PhotoUploadSlot({ label, value, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    onChange(file_url);
    setUploading(false);
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="w-32 h-24 object-cover rounded border border-gray-200" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <label className={`flex flex-col items-center justify-center w-32 h-24 border-2 border-dashed rounded cursor-pointer transition-colors ${uploading ? "border-blue-300 bg-blue-50" : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"}`}>
          {uploading ? (
            <span className="text-xs text-blue-500">Uploading...</span>
          ) : (
            <>
              <Upload className="w-5 h-5 text-gray-400 mb-1" />
              <span className="text-xs text-gray-400">Tap to add</span>
            </>
          )}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} disabled={uploading} />
        </label>
      )}
    </div>
  );
}