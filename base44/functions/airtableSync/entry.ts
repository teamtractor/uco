/**
 * airtableSync — Airtable ↔ UnitCard (Supabase/Base44) sync function
 *
 * Imported records are stored in the Base44 "UnitCard" entity,
 * which is physically backed by Supabase in the U-Command app database.
 * UnitCard IS the correct inventory target — no duplicate table needed.
 *
 * Actions: getStats | importFromAirtable | syncToAirtable | retryFailed | resolveConflict
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const AT_BASE  = "appKKT1k6D0ztTkc3";
const AT_TABLE = "tbl07FBYSwZQ13JJE";
const AT_TOKEN = Deno.env.get("AIRTABLE_TOKEN");

// Airtable formula / computed fields — NEVER write these back to Airtable
const AT_READONLY = new Set([
  "Stock #", "Days in Stock", "Unit Age (Days)",
  "Created", "Last Modified", "Stock Seq",
]);

// Field mapping: Airtable field name → UnitCard field name
const AT_TO_UC = {
  "Stock #":                   "stock_number",
  "Make":                      "make",
  "Model":                     "model",
  "Year":                      "year",
  "Serial / PIN / VIN":        "serial_pin_vin",
  "Product Type":              "equipment_type_name",
  "Product Category":          "equipment_family",
  "Status":                    "current_status",
  "Sub-Status":                "sub_status",
  "Location / Bay / Position": "location_lot_bay",
  "Acquisition Date":          "acquisition_date",
  "Acquisition Source":        "source_type",
  "Seller / Source Name":      "source_name",
  "Purchase Cost":             "purchase_trade_value",
  "Transport Cost":            "transport_cost",
  "Other Acquisition Costs":   "other_costs",
  "Current Hours":             "current_hours",
  "Overall Condition":         "condition",
  "Est. Recon Budget":         "est_recon_budget",
  "Target List Price":         "target_list_price",
  "Notes":                     "general_notes",
};

// Reverse map for pushing UC → AT (skip readonly fields)
const UC_TO_AT = Object.fromEntries(
  Object.entries(AT_TO_UC).filter(([atF]) => !AT_READONLY.has(atF)).map(([atF, ucF]) => [ucF, atF])
);

// ── Airtable HTTP helper ───────────────────────────────────────────────────────
async function atFetch(path, method = "GET", body = null) {
  const opts = {
    method,
    headers: { "Authorization": `Bearer ${AT_TOKEN}`, "Content-Type": "application/json" },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`https://api.airtable.com/v0/${AT_BASE}/${AT_TABLE}${path}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Airtable error ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

// Pull ALL AT records with auto-pagination
async function getAllAtRecords() {
  const all = [];
  let offset = null;
  do {
    const params = new URLSearchParams({ pageSize: "100" });
    if (offset) params.set("offset", offset);
    const data = await atFetch(`?${params}`);
    all.push(...(data.records || []));
    offset = data.offset || null;
  } while (offset);
  return all;
}

// Map Airtable record fields → UnitCard fields
function mapAtToUc(atRecord) {
  const f = atRecord.fields || {};
  const uc = { airtable_record_id: atRecord.id };
  for (const [atField, ucField] of Object.entries(AT_TO_UC)) {
    const val = f[atField];
    if (val !== undefined && val !== null && val !== "") uc[ucField] = val;
  }
  return uc;
}

// Map UnitCard fields → writable Airtable fields
function mapUcToAt(ucRecord) {
  const atFields = {};
  for (const [ucField, atField] of Object.entries(UC_TO_AT)) {
    const val = ucRecord[ucField];
    if (val !== undefined && val !== null && val !== "") atFields[atField] = val;
  }
  return atFields;
}

// Throttle helper to avoid rate limits
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Load ALL UnitCard records (paginated via list with high limit)
async function getAllUcRecords(base44) {
  const all = [];
  let skip = 0;
  const limit = 100;
  while (true) {
    const batch = await base44.asServiceRole.entities.UnitCard.list("created_date", limit, skip);
    if (!batch || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < limit) break;
    skip += limit;
    await sleep(300); // avoid rate limiting on paginated reads
  }
  return all;
}

// ── Main handler ──────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    // ── GET STATS ─────────────────────────────────────────────────────────────
    if (action === "getStats") {
      const all = await getAllUcRecords(base44);
      const total    = all.length;
      const linked   = all.filter(r => r.airtable_record_id).length;
      const pending  = all.filter(r => r.airtable_sync_status === "Pending Sync").length;
      const synced   = all.filter(r => r.airtable_sync_status === "Synced").length;
      const errors   = all.filter(r => r.airtable_sync_status === "Sync Error").length;
      const conflicts= all.filter(r => r.airtable_sync_status === "Conflict").length;
      const notSynced= all.filter(r => !r.airtable_sync_status || r.airtable_sync_status === "Not Synced").length;

      const lastSync = all
        .filter(r => r.last_synced_to_airtable_at)
        .sort((a, b) => new Date(b.last_synced_to_airtable_at) - new Date(a.last_synced_to_airtable_at))[0]
        ?.last_synced_to_airtable_at || null;

      const conflictRecords = all.filter(r => r.airtable_sync_status === "Conflict").map(r => ({
        id: r.id, stock_number: r.stock_number, make: r.make, model: r.model,
        airtable_record_id: r.airtable_record_id, airtable_sync_error: r.airtable_sync_error,
      }));
      const errorRecords = all.filter(r => r.airtable_sync_status === "Sync Error").map(r => ({
        id: r.id, stock_number: r.stock_number, make: r.make, model: r.model,
        airtable_record_id: r.airtable_record_id, airtable_sync_error: r.airtable_sync_error,
      }));

      return Response.json({ total, linked, pending, synced, errors, conflicts, notSynced, lastSync, conflictRecords, errorRecords });
    }

    // ── IMPORT FROM AIRTABLE → UnitCard (Supabase) ────────────────────────────
    if (action === "importFromAirtable") {
      const force = body.force === true; // force=true re-syncs all; default skips records synced < 24h ago
      if (!AT_TOKEN) {
        return Response.json({ error: "AIRTABLE_TOKEN secret is not set." }, { status: 500 });
      }

      const atRecords = await getAllAtRecords();
      const ucAll = await getAllUcRecords(base44);

      // Build lookup indexes
      const byAtId    = {};
      const bySerial  = {};
      const byStockNo = {};
      for (const uc of ucAll) {
        if (uc.airtable_record_id) byAtId[uc.airtable_record_id] = uc;
        if (uc.serial_pin_vin?.trim()) bySerial[uc.serial_pin_vin.trim().toLowerCase()] = uc;
        if (uc.stock_number?.trim()) byStockNo[uc.stock_number.trim().toLowerCase()] = uc;
      }

      let created = 0, updated = 0, skipped = 0, duplicates = 0;
      const importErrors = [];
      const toCreate = [];      // new records to bulk-create
      const toUpdate = [];      // { ucId, data } to update with throttle
      const now = new Date().toISOString();
      const STALE_MS = 24 * 60 * 60 * 1000; // 24 hours

      for (const atRec of atRecords) {
        const atId    = atRec.id;
        const atFields = atRec.fields || {};
        const serial  = (atFields["Serial / PIN / VIN"] || "").trim();
        const stockNo = (atFields["Stock #"] || "").trim();
        const label   = [stockNo, atFields["Make"], atFields["Model"]].filter(Boolean).join(" ");

        try {
          const mapped = mapAtToUc(atRec);
          mapped.last_synced_from_airtable_at = now;
          mapped.airtable_sync_status = "Synced";
          mapped.airtable_sync_error  = "";

          // Priority 1: match by airtable_record_id
          const existingById = byAtId[atId];
          if (existingById) {
            if (existingById.airtable_sync_status === "Pending Sync") {
              // Conflict: local edits not yet pushed — don't overwrite
              toUpdate.push({ ucId: existingById.id, data: {
                airtable_sync_status: "Conflict",
                airtable_sync_error: "Both Airtable and U-Command have changes since last sync.",
              }});
              skipped++; duplicates++;
              continue;
            }
            // Skip if synced recently and not forcing
            if (!force && existingById.airtable_sync_status === "Synced" && existingById.last_synced_from_airtable_at) {
              const age = Date.now() - new Date(existingById.last_synced_from_airtable_at).getTime();
              if (age < STALE_MS) { skipped++; continue; }
            }
            toUpdate.push({ ucId: existingById.id, data: mapped });
            updated++;
            continue;
          }

          // Priority 2: match by Serial / PIN / VIN
          const serialKey = serial.toLowerCase();
          const existingBySerial = serial ? bySerial[serialKey] : null;
          if (existingBySerial) {
            toUpdate.push({ ucId: existingBySerial.id, data: mapped });
            byAtId[atId] = existingBySerial;
            duplicates++; updated++;
            continue;
          }

          // Priority 3: match by Stock #
          const stockKey = stockNo.toLowerCase();
          const existingByStock = stockNo ? byStockNo[stockKey] : null;
          if (existingByStock) {
            toUpdate.push({ ucId: existingByStock.id, data: mapped });
            byAtId[atId] = existingByStock;
            duplicates++; updated++;
            continue;
          }

          // No match — validate required fields before creating
          const missingFields = [];
          if (!atFields["Make"])  missingFields.push("Make");
          if (!atFields["Model"]) missingFields.push("Model");
          if (!serial && !stockNo) missingFields.push("Serial / PIN / VIN or Stock #");
          if (missingFields.length > 0) {
            importErrors.push({ atRecordId: atId, serial: serial || "—", stockNo: stockNo || "—",
              label: label || atId, reason: `Missing required fields: ${missingFields.join(", ")}` });
            continue;
          }

          toCreate.push({ mapped, atId, serialKey: serialKey || null, stockKey: stockKey || null });

        } catch (err) {
          importErrors.push({ atRecordId: atId, serial: serial || "—", stockNo: stockNo || "—",
            label: label || atId, reason: err.message || "Unknown error" });
        }
      }

      // Process updates with 250ms throttle between each
      for (const { ucId, data } of toUpdate) {
        try {
          await base44.asServiceRole.entities.UnitCard.update(ucId, data);
        } catch (err) {
          importErrors.push({ atRecordId: "(update)", serial: "—", stockNo: "—",
            label: ucId, reason: err.message });
          updated = Math.max(0, updated - 1);
        }
        await sleep(250);
      }

      // Bulk-create new records in batches of 5 with 600ms pause between batches
      const BATCH = 5;
      for (let i = 0; i < toCreate.length; i += BATCH) {
        const chunk = toCreate.slice(i, i + BATCH);
        try {
          const results = await base44.asServiceRole.entities.UnitCard.bulkCreate(chunk.map(c => c.mapped));
          const arr = Array.isArray(results) ? results : [];
          for (let j = 0; j < chunk.length; j++) {
            const { atId: aid, serialKey: sk, stockKey: stk } = chunk[j];
            const newUc = arr[j];
            if (newUc) {
              if (sk) bySerial[sk] = newUc;
              if (stk) byStockNo[stk] = newUc;
              byAtId[aid] = newUc;
              created++;
            }
          }
        } catch (err) {
          // Fallback: individual creates with 500ms gap
          for (const { mapped, atId: aid, serialKey: sk, stockKey: stk } of chunk) {
            try {
              await sleep(500);
              const newUc = await base44.asServiceRole.entities.UnitCard.create(mapped);
              if (sk) bySerial[sk] = newUc;
              if (stk) byStockNo[stk] = newUc;
              byAtId[aid] = newUc;
              created++;
            } catch (e2) {
              importErrors.push({ atRecordId: aid, serial: mapped.serial_pin_vin || "—",
                stockNo: mapped.stock_number || "—", label: aid, reason: e2.message });
            }
          }
        }
        if (i + BATCH < toCreate.length) await sleep(600);
      }

      return Response.json({
        success: true,
        storage: "UnitCard entity — Supabase (Base44 app database)",
        total: atRecords.length,
        created,
        updated,
        skipped,
        duplicates,
        errorCount: importErrors.length,
        errors: importErrors,
      });
    }

    // ── SYNC PENDING UC → AIRTABLE ────────────────────────────────────────────
    if (action === "syncToAirtable") {
      const pending = await base44.asServiceRole.entities.UnitCard.filter({ airtable_sync_status: "Pending Sync" });
      let synced = 0, errors = 0;

      for (const uc of pending) {
        const atFields = mapUcToAt(uc);
        try {
          if (uc.airtable_record_id) {
            await atFetch(`/${uc.airtable_record_id}`, "PATCH", { fields: atFields });
          } else {
            // Dup-safe: search AT by serial first
            let existingAtId = null;
            if (uc.serial_pin_vin) {
              const s = await atFetch(`?filterByFormula=${encodeURIComponent(`{Serial / PIN / VIN}="${uc.serial_pin_vin}"`)}&pageSize=1`);
              existingAtId = s.records?.[0]?.id || null;
            }
            if (existingAtId) {
              await atFetch(`/${existingAtId}`, "PATCH", { fields: atFields });
              await base44.asServiceRole.entities.UnitCard.update(uc.id, { airtable_record_id: existingAtId });
            } else {
              const created = await atFetch("", "POST", { fields: atFields });
              await base44.asServiceRole.entities.UnitCard.update(uc.id, { airtable_record_id: created.id });
            }
          }
          await base44.asServiceRole.entities.UnitCard.update(uc.id, {
            airtable_sync_status: "Synced",
            last_synced_to_airtable_at: new Date().toISOString(),
            airtable_sync_error: "",
          });
          synced++;
        } catch (err) {
          await base44.asServiceRole.entities.UnitCard.update(uc.id, {
            airtable_sync_status: "Sync Error",
            airtable_sync_error: err.message,
          });
          errors++;
        }
      }

      return Response.json({ success: true, synced, errors, total: pending.length });
    }

    // ── RETRY FAILED ──────────────────────────────────────────────────────────
    if (action === "retryFailed") {
      const failed = await base44.asServiceRole.entities.UnitCard.filter({ airtable_sync_status: "Sync Error" });
      for (const uc of failed) {
        await base44.asServiceRole.entities.UnitCard.update(uc.id, { airtable_sync_status: "Pending Sync", airtable_sync_error: "" });
      }

      const nowPending = await base44.asServiceRole.entities.UnitCard.filter({ airtable_sync_status: "Pending Sync" });
      let synced = 0, errors = 0;

      for (const uc of nowPending) {
        try {
          const atFields = mapUcToAt(uc);
          if (uc.airtable_record_id) {
            await atFetch(`/${uc.airtable_record_id}`, "PATCH", { fields: atFields });
          } else {
            const created = await atFetch("", "POST", { fields: atFields });
            await base44.asServiceRole.entities.UnitCard.update(uc.id, { airtable_record_id: created.id });
          }
          await base44.asServiceRole.entities.UnitCard.update(uc.id, {
            airtable_sync_status: "Synced",
            last_synced_to_airtable_at: new Date().toISOString(),
            airtable_sync_error: "",
          });
          synced++;
        } catch (err) {
          await base44.asServiceRole.entities.UnitCard.update(uc.id, {
            airtable_sync_status: "Sync Error",
            airtable_sync_error: err.message,
          });
          errors++;
        }
      }
      return Response.json({ success: true, synced, errors, total: nowPending.length });
    }

    // ── RESOLVE CONFLICT ──────────────────────────────────────────────────────
    if (action === "resolveConflict") {
      const { unitCardId, winner } = body;
      if (!unitCardId || !winner) return Response.json({ error: "Missing unitCardId or winner" }, { status: 400 });

      const uc = await base44.asServiceRole.entities.UnitCard.get(unitCardId);
      if (!uc) return Response.json({ error: "UnitCard not found" }, { status: 404 });

      if (winner === "airtable") {
        const atRec = await atFetch(`/${uc.airtable_record_id}`);
        const mapped = mapAtToUc(atRec);
        mapped.airtable_sync_status = "Synced";
        mapped.last_synced_from_airtable_at = new Date().toISOString();
        mapped.airtable_sync_error = "";
        await base44.asServiceRole.entities.UnitCard.update(unitCardId, mapped);
      } else {
        await atFetch(`/${uc.airtable_record_id}`, "PATCH", { fields: mapUcToAt(uc) });
        await base44.asServiceRole.entities.UnitCard.update(unitCardId, {
          airtable_sync_status: "Synced",
          last_synced_to_airtable_at: new Date().toISOString(),
          airtable_sync_error: "",
        });
      }
      return Response.json({ success: true });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});