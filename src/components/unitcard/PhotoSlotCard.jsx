import { useRef, useState } from "react";
import { Camera, Upload, X, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

async function compressImage(file, maxPx = 1500) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      canvas.toBlob(resolve, "image/jpeg", 0.85);
    };
    img.src = url;
  });
}

export default function PhotoSlotCard({ slot, photo, onUploaded, onRemove }) {
  const [uploading, setUploading] = useState(false);
  const cameraRef = useRef();
  const uploadRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    const blob = await compressImage(file);
    const compressed = new File([blob], file.name, { type: "image/jpeg" });
    const { file_url } = await base44.integrations.Core.UploadFile({ file: compressed });
    setUploading(false);
    onUploaded(file_url);
  };

  return (
    <div className="flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
      {/* Label */}
      <div className="px-2 py-1.5 bg-gray-50 border-b border-gray-200 text-center">
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wide leading-tight">{slot.label}</span>
      </div>

      {/* Photo area */}
      <div className="relative flex-1 bg-gray-50 flex items-center justify-center" style={{ minHeight: 110 }}>
        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-xs">Uploading...</span>
          </div>
        ) : photo ? (
          <>
            <img
              src={photo.photo_url}
              alt={slot.label}
              className="w-full h-full object-cover"
              style={{ maxHeight: 140 }}
            />
            <button
              onClick={onRemove}
              className="absolute top-1 right-1 w-6 h-6 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center shadow"
            >
              <X className="w-3.5 h-3.5 text-white" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-gray-400 px-2 py-4 border-2 border-dashed border-gray-200 rounded m-2 w-full text-center">
            <Camera className="w-6 h-6" />
            <span className="text-xs leading-tight">Tap to capture<br />or upload</span>
          </div>
        )}
      </div>

      {/* Buttons */}
      {!photo && !uploading && (
        <div className="flex border-t border-gray-200">
          <button
            onClick={() => cameraRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-colors border-r border-gray-200"
            title="Use camera"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Camera</span>
          </button>
          <button
            onClick={() => uploadRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            title="Upload file"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>
        </div>
      )}

      {/* Hidden inputs */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={e => handleFile(e.target.files?.[0])}
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}