export const EQUIPMENT_TYPE_ALIAS_MAP = {
  "COMPACT TRACTOR": "Compact Tractor",
  "TRACTOR": "Compact Tractor",
  "UTILITY TRACTOR": "Compact Tractor",
  "SKID STEER LOADER": "Skid Steer / CTL",
  "COMPACT TRACK LOADER": "Skid Steer / CTL",
  "CTL": "Skid Steer / CTL",
  "SKID STEER / CTL": "Skid Steer / CTL",
  "SKID STEER": "Skid Steer / CTL",
  "EXCAVATOR": "Excavator / Mini Excavator",
  "MINI EXCAVATOR": "Excavator / Mini Excavator",
  "HYDRAULIC EXCAVATOR": "Excavator / Mini Excavator",
  "BACKHOE LOADER": "Backhoe Loader",
  "BACKHOE": "Backhoe Loader",
  "FORKLIFT": "Forklift / Telehandler",
  "TELEHANDLER": "Forklift / Telehandler",
  "REACH FORKLIFT": "Forklift / Telehandler",
  "TRAILER": "Trailer",
  "EQUIPMENT TRAILER": "Trailer",
  "UTILITY TRAILER": "Trailer",
  "FLATBED TRAILER": "Trailer",
  "LOWBOY TRAILER": "Trailer",
  "TRUCK": "Truck / Commercial Vehicle",
  "COMMERCIAL VEHICLE": "Truck / Commercial Vehicle",
  "DUMP TRUCK": "Truck / Commercial Vehicle",
  "UTV": "UTV / Side-by-Side",
  "SIDE BY SIDE": "UTV / Side-by-Side",
  "SIDE-BY-SIDE": "UTV / Side-by-Side",
  "MOWER": "Mower - ZTR / Stand-On / Walk-Behind",
  "ZERO TURN": "Mower - ZTR / Stand-On / Walk-Behind",
  "ZERO-TURN MOWER": "Mower - ZTR / Stand-On / Walk-Behind",
  "ZTR": "Mower - ZTR / Stand-On / Walk-Behind",
  "STAND-ON MOWER": "Mower - ZTR / Stand-On / Walk-Behind",
  "WALK-BEHIND MOWER": "Mower - ZTR / Stand-On / Walk-Behind",
  "GENERATOR": "Generator",
  "GENERATOR SET": "Generator",
  "GENSET": "Generator",
  "LIGHT TOWER": "Light Tower",
  "LIGHTING TOWER": "Light Tower",
  "AIR COMPRESSOR": "Air Compressor",
  "PORTABLE AIR COMPRESSOR": "Air Compressor",
  "WHEEL LOADER": "Wheel Loader",
  "ARTICULATED WHEEL LOADER": "Wheel Loader",
  "CRAWLER DOZER": "Crawler Dozer",
  "DOZER": "Crawler Dozer",
  "CRAWLER TRACTOR": "Crawler Dozer",
  "TRACK DOZER": "Crawler Dozer",
  "AERIAL LIFT": "Aerial Lift",
  "BOOM LIFT": "Aerial Lift",
  "SCISSOR LIFT": "Aerial Lift",
  "ARTICULATING BOOM LIFT": "Aerial Lift",
  "TELESCOPIC BOOM LIFT": "Aerial Lift",
  "AERIAL WORK PLATFORM": "Aerial Lift",
  "AWP": "Aerial Lift",
  "SKID STEER ATTACHMENT": "Skid Steer / Excavator Attachment",
  "EXCAVATOR ATTACHMENT": "Skid Steer / Excavator Attachment",
  "COMPACT EXCAVATOR ATTACHMENT": "Skid Steer / Excavator Attachment",
  "ATTACHMENT": "General Attachment / Accessory",
  "GENERAL ATTACHMENT": "General Attachment / Accessory",
  "ACCESSORY": "General Attachment / Accessory",
  "3-POINT IMPLEMENT": "3-Point Implement",
  "THREE POINT IMPLEMENT": "3-Point Implement",
  "IMPLEMENT": "3-Point Implement",
  "LOADER ATTACHMENT": "Loader Attachment",
  "SWEEPER": "Sweeper / Scrubber",
  "SCRUBBER": "Sweeper / Scrubber",
  "SWEEPER SCRUBBER": "Sweeper / Scrubber",
  "WELDER": "Welder / Welding Machine",
  "WELDING MACHINE": "Welder / Welding Machine",
};

export function resolveEquipmentTypeAlias(rawType) {
  if (!rawType) return null;
  return EQUIPMENT_TYPE_ALIAS_MAP[rawType.toUpperCase().trim()] || null;
}

export function wordOverlapScore(a, b) {
  const tokenize = s => (s || "").toLowerCase().split(/[\s\/\-,]+/).filter(w => w.length > 2);
  const wa = tokenize(a);
  const wb = tokenize(b);
  if (!wa.length || !wb.length) return 0;
  const overlap = wa.filter(w => wb.some(x => x.includes(w) || w.includes(x)));
  return overlap.length / Math.max(wa.length, wb.length);
}

export function findBestEquipmentTypeMatch(rawType, equipmentTypes) {
  if (!rawType || !equipmentTypes?.length) return null;

  const alias = resolveEquipmentTypeAlias(rawType);
  if (alias) {
    const match = equipmentTypes.find(t => t.name === alias);
    if (match) return match;
  }

  const exact = equipmentTypes.find(t => t.name?.toLowerCase() === rawType.toLowerCase());
  if (exact) return exact;

  let bestScore = 0;
  let bestMatch = null;
  for (const t of equipmentTypes) {
    const score = wordOverlapScore(t.name || "", rawType);
    if (score > bestScore) { bestScore = score; bestMatch = t; }
  }
  return bestScore >= 0.4 ? bestMatch : null;
}