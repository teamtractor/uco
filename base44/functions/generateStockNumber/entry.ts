import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const MIN_STOCK = 40001;
const MAX_STOCK = 99999;

function formatStock(n) {
  return "00" + String(n).padStart(5, "0");
}

function parseStock(s) {
  if (!s || typeof s !== "string") return null;
  // Accept both "0040001" and legacy formats like "STK-2024-001"
  const m = s.match(/^00(\d{5})$/);
  if (!m) return null;
  return parseInt(m[1], 10);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Fetch all unit cards to find the highest stock number in the 00XXXXX format
    let highest = MIN_STOCK - 1;
    let skip = 0;
    const pageSize = 200;

    while (true) {
      const units = await base44.asServiceRole.entities.UnitCard.list('created_date', pageSize, skip);
      for (const unit of units) {
        const n = parseStock(unit.stock_number);
        if (n !== null && n > highest) highest = n;
      }
      if (units.length < pageSize) break;
      skip += pageSize;
    }

    const next = Math.max(highest + 1, MIN_STOCK);

    if (next > MAX_STOCK) {
      return Response.json({ error: 'Stock number range exhausted (max 0099999)' }, { status: 500 });
    }

    const stockNumber = formatStock(next);

    // Double-check no duplicate exists (race condition guard)
    const existing = await base44.asServiceRole.entities.UnitCard.filter({ stock_number: stockNumber });
    if (existing.length > 0) {
      // Try one more
      const fallback = formatStock(next + 1);
      const existingFallback = await base44.asServiceRole.entities.UnitCard.filter({ stock_number: fallback });
      if (existingFallback.length > 0) {
        return Response.json({ error: 'Could not assign unique stock number, please retry' }, { status: 409 });
      }
      return Response.json({ stock_number: fallback });
    }

    return Response.json({ stock_number: stockNumber });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});