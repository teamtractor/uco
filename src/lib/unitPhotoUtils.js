/**
 * Resolves the best available photo URL from a unit's photo_urls field.
 * Handles: array of strings, array of Airtable attachment objects,
 *           array of mixed, or JSON string encoding any of the above.
 */
export function resolvePhotoUrls(unit) {
  if (!unit) return [];
  let raw = unit.photo_urls;

  // Parse JSON string
  if (typeof raw === "string") {
    try { raw = JSON.parse(raw); } catch (_) { return raw ? [raw] : []; }
  }

  if (!Array.isArray(raw)) return [];

  const urls = [];
  for (const item of raw) {
    if (!item) continue;
    if (typeof item === "string") {
      urls.push(item);
    } else if (typeof item === "object") {
      // Airtable attachment or thumbnail object — pick best available
      const u =
        item.url ||
        item.full ||
        item.original ||
        item.thumbnails?.large?.url ||
        item.thumbnails?.full?.url ||
        item.large?.url ||
        item.thumbnailUrl ||
        item.thumbnails?.small?.url ||
        null;
      if (u) urls.push(u);
    }
  }
  return urls.filter(Boolean);
}

/** Returns the first (primary) photo URL for a unit, or null. */
export function getUnitPhotoUrl(unit) {
  return resolvePhotoUrls(unit)[0] || null;
}