import { Camera } from "lucide-react";
import PhotoUploadSlot from "../shared/PhotoUploadSlot";

const SERIAL_SLOTS = [
  { key: "serial_main", label: "Main Serial / VIN Plate" },
  { key: "serial_engine", label: "Engine Serial Plate" },
  { key: "serial_transmission", label: "Transmission / Axle Plate (if visible)" },
  { key: "serial_hourmeter", label: "Hour Meter" },
  { key: "serial_additional", label: "Additional ID Plate (if any)" },
];

export default function Step1SerialPhotos({ photos, onPhotoChange, serialNumber, onSerialNumberChange }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
        <Camera className="w-4 h-4" /> Serial Number Photos
      </h3>
      <p className="text-xs text-[#64748B] mb-5">
        Photograph each serial plate on the unit. Capture what's visible — skip what isn't accessible.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 mb-6">
        {SERIAL_SLOTS.map(slot => (
          <PhotoUploadSlot
            key={slot.key}
            label={slot.label}
            value={photos[slot.key] || ""}
            onChange={url => onPhotoChange(slot.key, url)}
          />
        ))}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1.5">
          Confirm / Enter Serial # (if pending on card)
        </label>
        <input
          type="text"
          value={serialNumber}
          onChange={e => onSerialNumberChange(e.target.value)}
          placeholder="e.g. 1T0Z40SXCA123456"
          className="w-full max-w-sm border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[#0D2137]"
        />
        <p className="text-xs text-[#94A3B8] mt-1">Leave blank if already confirmed on the Unit Card.</p>
      </div>
    </div>
  );
}

export { SERIAL_SLOTS };