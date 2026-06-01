import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Camera } from "lucide-react";
import SectionHeader from "./SectionHeader";
import PhotoSlotCard from "./PhotoSlotCard";
import { UNIVERSAL_SLOTS, CLASS_SLOTS, GENERIC_SLOTS, getClassKey } from "./photoSlots";

function CategoryGroup({ category, slots, photoMap, onUploaded, onRemove }) {
  const filled = slots.filter(s => photoMap[s.key]).length;
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{category}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${filled === slots.length ? "bg-green-100 text-green-700" : filled > 0 ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-500"}`}>
          {filled}/{slots.length}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {slots.map(slot => (
          <PhotoSlotCard
            key={slot.key}
            slot={slot}
            photo={photoMap[slot.key]}
            onUploaded={(url) => onUploaded(slot, url)}
            onRemove={() => onRemove(slot.key)}
          />
        ))}
      </div>
    </div>
  );
}

export default function PhotoGallery({ unitCardId, equipmentTypeName, hasCustomTemplate, onPhotoCompletion }) {
  const [photos, setPhotos] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  useEffect(() => {
    if (!unitCardId) return;
    base44.entities.UnitPhoto.filter({ unit_card_id: unitCardId }).then(setPhotos);
  }, [unitCardId]);

  const photoMap = {};
  photos.forEach(p => { photoMap[p.slot_name] = p; });

  // For generic (no custom template) types, use only GENERIC_SLOTS
  const isGeneric = hasCustomTemplate === false;
  const classKey = isGeneric ? null : getClassKey(equipmentTypeName);
  const classSlotGroup = classKey ? CLASS_SLOTS[classKey] : null;

  const totalSlots = isGeneric
    ? GENERIC_SLOTS.slots.length
    : UNIVERSAL_SLOTS.reduce((a, g) => a + g.slots.length, 0) + (classSlotGroup ? classSlotGroup.slots.length : 0);
  const totalFilled = photos.length;

  // Notify parent of completion status whenever photos change
  useEffect(() => {
    if (onPhotoCompletion && totalSlots > 0) {
      onPhotoCompletion(totalFilled >= totalSlots);
    }
  }, [totalFilled, totalSlots]);

  const handleUploaded = useCallback(async (slot, photoUrl) => {
    const record = await base44.entities.UnitPhoto.create({
      unit_card_id: unitCardId,
      slot_name: slot.key,
      slot_label: slot.label,
      slot_category: slot.category || "",
      photo_url: photoUrl,
      captured_date: new Date().toISOString(),
      captured_by: user?.email || "",
    });
    setPhotos(prev => [...prev.filter(p => p.slot_name !== slot.key), record]);
  }, [unitCardId, user]);

  const handleRemove = useCallback(async (slotKey) => {
    const existing = photos.find(p => p.slot_name === slotKey);
    if (existing) {
      await base44.entities.UnitPhoto.delete(existing.id);
      setPhotos(prev => prev.filter(p => p.slot_name !== slotKey));
    }
  }, [photos]);

  if (!unitCardId) {
    return (
      <div className="rounded border border-gray-200 overflow-hidden">
        <div className="px-4 py-2 flex items-center justify-between" style={{ backgroundColor: "#0D2137" }}>
          <span className="text-sm font-semibold text-white tracking-wide uppercase">Photo Gallery</span>
        </div>
        <div className="bg-white p-6 text-center text-sm text-gray-400">
          <Camera className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          Save this unit card first to enable photo uploads.
        </div>
      </div>
    );
  }

  const pct = totalSlots > 0 ? (totalFilled / totalSlots) * 100 : 0;
  const barColor = totalFilled === 0 ? "bg-gray-300" : pct === 100 ? "bg-green-500" : pct >= 50 ? "bg-yellow-400" : "bg-red-500";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <div className="px-4 py-2 rounded-t flex items-center justify-between" style={{ backgroundColor: "#0D2137" }}>
        <span className="text-sm font-semibold text-white tracking-wide uppercase">Photo Gallery</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${totalFilled >= totalSlots ? "bg-green-500 text-white" : "bg-white/20 text-white"}`}>
          {totalFilled} / {totalSlots} photos
        </span>
      </div>

      {/* Summary bar */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2.5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-600">
            Photos: <strong>{totalFilled} of {totalSlots}</strong> required slots filled
          </span>
          {pct === 100 && <span className="text-xs font-semibold text-green-600">✓ Complete</span>}
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="bg-white p-4">
        {isGeneric ? (
          <CategoryGroup
            category={GENERIC_SLOTS.category}
            slots={GENERIC_SLOTS.slots}
            photoMap={photoMap}
            onUploaded={handleUploaded}
            onRemove={handleRemove}
          />
        ) : (
          <>
            {UNIVERSAL_SLOTS.map(group => (
              <CategoryGroup
                key={group.category}
                category={group.category}
                slots={group.slots}
                photoMap={photoMap}
                onUploaded={handleUploaded}
                onRemove={handleRemove}
              />
            ))}

            {classSlotGroup && (
              <>
                <div className="my-3 border-t border-gray-100" />
                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                  {classSlotGroup.category} — Type-Specific Photos
                </div>
                <CategoryGroup
                  category={classSlotGroup.category}
                  slots={classSlotGroup.slots}
                  photoMap={photoMap}
                  onUploaded={handleUploaded}
                  onRemove={handleRemove}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}