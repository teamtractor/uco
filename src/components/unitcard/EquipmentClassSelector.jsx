import { useMemo } from "react";

/**
 * Two cascading dropdowns: Category → Type
 * Props:
 *   categories: EquipmentCategory[]
 *   types: EquipmentType[]
 *   categoryId: string
 *   typeId: string
 *   onCategoryChange: (id) => void
 *   onTypeChange: (id) => void
 *   disabled?: boolean
 */
export default function EquipmentClassSelector({
  categories,
  types,
  categoryId,
  typeId,
  onCategoryChange,
  onTypeChange,
  disabled = false,
}) {
  const sortedCategories = useMemo(
    () => [...(categories || [])].sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
    [categories]
  );

  const filteredTypes = useMemo(
    () =>
      categoryId
        ? [...(types || [])]
            .filter(t => t.category_id === categoryId)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
        : [],
    [types, categoryId]
  );

  const handleCategoryChange = (newCatId) => {
    onCategoryChange(newCatId);
    onTypeChange(""); // reset type when category changes
  };

  return (
    <div className="flex flex-col sm:flex-row gap-2">
      {/* Category */}
      <select
        className="flex-1 w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-sm text-sm text-[#1E293B] focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] transition-colors"
        value={categoryId || ""}
        onChange={e => handleCategoryChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">— Select Category —</option>
        {sortedCategories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      {/* Type */}
      <select
        className="flex-1 w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-sm text-sm text-[#1E293B] focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] transition-colors disabled:bg-gray-50 disabled:text-gray-400"
        value={typeId || ""}
        onChange={e => onTypeChange(e.target.value)}
        disabled={disabled || !categoryId}
      >
        <option value="">— Select Type —</option>
        {filteredTypes.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>
    </div>
  );
}