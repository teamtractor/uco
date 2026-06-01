/**
 * supabaseInventory — Supabase public.inventory_units as the primary inventory database
 *
 * Actions:
 *   setupSchema         → Returns SQL to run in Supabase SQL Editor (DDL cannot run via REST API)
 *   getStats            → UnitCard count + inventory_units count + linked count
 *   migrateFromUnitCard → Reads all Base44 UnitCard records, upserts to inventory_units
 *   importFromAirtable  → Reads all Airtable TR_Units, upserts to inventory_units
 *   getInventoryStats   → Stats for UsedInventory dashboard (active, inRecon, listed, sold, costs)
 *   listUnits           → List inventory_units with tab/search filter
 *   getUnit             → Single unit by UUID
 *   updateUnit          → Update writable fields in inventory_units
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const AT_BASE  = "appKKT1k6D0ztTkc3";
const AT_TABLE = "tbl07FBYSwZQ13JJE";
const AT_TOKEN = Deno.env.get("AIRTABLE_TOKEN");
const SB_URL   = Deno.env.get("SUPABASE_URL");
const SB_KEY   = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Pick first non-empty value from multiple Airtable field name aliases
function pick(fields, ...keys) {
  for (const k of keys) {
    const v = fields[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return null;
}

// Parse year safely: must be integer between 1900-2100
function parseYear(raw) {
  if (!raw) return null;
  const n = parseInt(String(raw).trim());
  return (n > 1900 && n < 2100) ? n : null;
}

// Parse a date value to YYYY-MM-DD string, or null
function parseDate(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  // Airtable ISO date: 2024-03-15 or 2024-03-15T... — take first 10 chars
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  // Try JS Date parse as fallback
  const d = new Date(s);
  if (!isNaN(d)) return d.toISOString().slice(0, 10);
  return null;
}

// ── Supabase REST helpers ─────────────────────────────────────────────────────
function sbHeaders(prefer = null) {
  const h = {
    "Authorization": `Bearer ${SB_KEY}`,
    "apikey": SB_KEY,
    "Content-Type": "application/json",
  };
  if (prefer) h["Prefer"] = prefer;
  return h;
}

async function sbFetch(path, method = "GET", body = null, prefer = null) {
  const opts = { method, headers: sbHeaders(prefer) };
  if (body !== null) opts.body = JSON.stringify(body);
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, opts);
  if (res.status === 204) return null;
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

// ── Airtable helpers ──────────────────────────────────────────────────────────
async function atFetch(path) {
  const res = await fetch(`https://api.airtable.com/v0/${AT_BASE}/${AT_TABLE}${path}`, {
    headers: { "Authorization": `Bearer ${AT_TOKEN}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Airtable error ${res.status}`);
  return data;
}

async function getAllAtRecords() {
  const all = [];
  let offset = null;
  do {
    const params = new URLSearchParams({ pageSize: "100" });
    if (offset) params.set("offset", offset);
    const data = await atFetch(`?${params}`);
    all.push(...(data.records || []));
    offset = data.offset || null;
    if (offset) await sleep(200);
  } while (offset);
  return all;
}

// ── Constrained column safe mappings ─────────────────────────────────────────
// Airtable status → closest safe Supabase status (all become 'incoming' by default)
const AT_STATUS_TO_SB = {
  "Sold":          "sold",
  "Archived":      "archived",
};

// ── Map Airtable record → inventory_units row ─────────────────────────────────
function atToRow(atRec) {
  const f = atRec.fields || {};

  // Serial: null if blank/empty — unique constraint means empty string would collide
  const serial = (f["Serial / PIN / VIN"] || "").trim() || null;

  // Stock number: fallback to AT-{recordId} if Airtable hasn't assigned one yet
  const stockNum = (f["Stock #"] || "").trim() || `AT-${atRec.id}`;

  // Supabase status: map known AT statuses, default everything else to 'incoming'
  const atStatus = (f["Status"] || "").trim();
  const sbStatus = AT_STATUS_TO_SB[atStatus] || "incoming";

  const imgs = (f["Unit Umage (int)"] || []).map(img =>
    img.thumbnails?.large?.url || img.thumbnails?.full?.url || img.url
  ).filter(Boolean);

  const purchaseCost = f["Purchase Cost"] ? parseFloat(f["Purchase Cost"]) : null;

  return {
    // ── Constrained Supabase enum columns — MUST use valid values ──
    status:         sbStatus,   // Supabase status enum (not Airtable display value)
    condition_type: "used",     // Airtable used equipment → 'used'
    sourcing_type:  "stock",    // Default safe value
    photo_status:   "needed",   // Default safe value

    // ── Airtable identity columns ──
    airtable_record_id:          atRec.id,
    stock_number:                stockNum,
    serial_number:               serial,           // pre-existing Supabase column — null if empty
    serial_pin_vin:              serial,           // compatibility column

    // ── Unit identity ──
    make:                        f["Make"] || null,
    model:                       f["Model"] || null,
    year:                        parseYear(pick(f, "Year", "Model Year", "model_year", "Year (Model Year)", "Yr")),
    equipment_type_name:         f["Product Type"] || null,
    equipment_family:            f["Product Category"] || null,

    // ── Airtable operational values (display) — in compatibility columns ──
    current_status:              atStatus || null,
    sub_status:                  f["Sub-Status"] || null,
    condition:                   f["Overall Condition"] || null,
    location_lot_bay:            pick(f, "Location / Bay / Position", "Location", "Bay / Position",
                                       "Lot Location", "Current Location", "Bay", "Location/Bay/Position"),
    acquisition_date:            parseDate(pick(f,
                                   "Acquisition Date", "Date Acquired", "Receive Date",
                                   "Received Date", "Intake Date", "Date In", "Received") ||
                                   atRec.createdTime),  // createdTime as last-resort fallback
    source_type:                 f["Acquisition Source"] || null,
    source_name:                 f["Seller / Source Name"] || null,

    // ── Costs ──
    purchase_trade_value:        purchaseCost,
    transport_cost:              f["Transport Cost"] ? parseFloat(f["Transport Cost"]) : null,
    other_costs:                 f["Other Acquisition Costs"] ? parseFloat(f["Other Acquisition Costs"]) : null,
    est_recon_budget:            f["Est. Recon Budget"] ? parseFloat(f["Est. Recon Budget"]) : null,

    // ── Operational ──
    current_hours:               f["Current Hours"] ? parseFloat(f["Current Hours"]) : null,
    general_notes:               f["Notes"] || null,
    photo_urls:                  imgs,

    // ── Sync metadata ──
    airtable_sync_status:        "Synced",
    last_synced_from_airtable_at: new Date().toISOString(),
  };
}

// ── Map UnitCard record → inventory_units row ─────────────────────────────────
function ucToRow(uc) {
  return {
    unit_card_id:                uc.id,
    airtable_record_id:          uc.airtable_record_id || null,
    stock_number:                uc.stock_number || null,
    make:                        uc.make || null,
    model:                       uc.model || null,
    year:                        uc.year ? parseInt(uc.year) : null,
    serial_pin_vin:              uc.serial_pin_vin || null,
    equipment_type_name:         uc.equipment_type_name || null,
    equipment_family:            uc.equipment_family || null,
    current_status:              uc.current_status || null,
    sub_status:                  uc.sub_status || null,
    location_lot_bay:            uc.location_lot_bay || null,
    acquisition_date:            uc.acquisition_date || null,
    source_type:                 uc.source_type || null,
    source_name:                 uc.source_name || null,
    purchase_trade_value:        uc.purchase_trade_value ? parseFloat(uc.purchase_trade_value) : null,
    transport_cost:              uc.transport_cost      ? parseFloat(uc.transport_cost) : null,
    other_costs:                 uc.other_costs         ? parseFloat(uc.other_costs) : null,
    current_hours:               uc.current_hours       ? parseFloat(uc.current_hours) : null,
    condition:                   uc.condition || null,
    est_recon_budget:            uc.est_recon_budget    ? parseFloat(uc.est_recon_budget) : null,
    target_list_price:           uc.target_list_price   ? parseFloat(uc.target_list_price) : null,
    general_notes:               uc.general_notes || null,
    photo_urls:                  [],
    airtable_sync_status:        uc.airtable_sync_status || "Not Synced",
    last_synced_from_airtable_at: uc.last_synced_from_airtable_at || null,
    last_synced_to_airtable_at:  uc.last_synced_to_airtable_at || null,
  };
}

// ── Load all UnitCard records from Base44 ────────────────────────────────────
async function getAllUcRecords(base44) {
  const all = [];
  let skip = 0;
  while (true) {
    const batch = await base44.asServiceRole.entities.UnitCard.list("created_date", 100, skip);
    if (!batch || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
    skip += 100;
    await sleep(300);
  }
  return all;
}

// ── Upsert rows using on_conflict (requires unique constraint on conflictCol) ─────
// Returns { ok: bool, body: parsed JSON or null }
async function sbPost(path, body, prefer = "return=minimal") {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method: "POST",
    headers: sbHeaders(prefer),
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const parsed = text ? JSON.parse(text).catch?.() ?? JSON.parse(text) : null;
  return { ok: res.ok || res.status === 204, status: res.status, body: parsed };
}

async function sbPatch(filter, data) {
  const res = await fetch(`${SB_URL}/rest/v1/inventory_units?${filter}`, {
    method: "PATCH",
    headers: sbHeaders("return=representation"),
    body: JSON.stringify(data),
  });
  const text = await res.text();
  const parsed = text ? JSON.parse(text) : [];
  return { ok: res.ok, status: res.status, rows: Array.isArray(parsed) ? parsed : [], body: parsed };
}

// Upsert via serial_number unique constraint (for records with serial)
async function bulkUpsertBySerial(rows) {
  const BATCH = 50;
  let ok = 0;
  const errs = [];
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    const res = await fetch(
      `${SB_URL}/rest/v1/inventory_units?on_conflict=serial_number`,
      { method: "POST", headers: sbHeaders("resolution=merge-duplicates,return=minimal"), body: JSON.stringify(chunk) }
    );
    if (res.ok || res.status === 204) {
      ok += chunk.length;
    } else {
      // Retry individually
      for (const row of chunk) {
        const r = await fetch(
          `${SB_URL}/rest/v1/inventory_units?on_conflict=serial_number`,
          { method: "POST", headers: sbHeaders("resolution=merge-duplicates,return=minimal"), body: JSON.stringify([row]) }
        );
        if (r.ok || r.status === 204) {
          ok++;
        } else {
          let err = {}; try { err = await r.json(); } catch (_) {}
          errs.push({ airtable_id: row.airtable_record_id, stock: row.stock_number,
            label: [row.make, row.model].filter(Boolean).join(" "),
            http_status: r.status, code: err.code, error: err.message || `HTTP ${r.status}`,
            details: err.details, hint: err.hint });
        }
        await sleep(60);
      }
    }
    if (i + BATCH < rows.length) await sleep(200);
  }
  return { ok, errs };
}

// For records without serial: PATCH existing (by airtable_record_id filter), INSERT if new
async function upsertNoSerial(row) {
  // Try update first (no unique constraint needed for WHERE filter)
  const patch = await sbPatch(`airtable_record_id=eq.${encodeURIComponent(row.airtable_record_id)}`, row);
  if (!patch.ok) return { ok: false, body: patch.body };
  if (patch.rows.length > 0) return { ok: true, action: "updated" };
  // No existing row — plain INSERT
  const res = await fetch(`${SB_URL}/rest/v1/inventory_units`, {
    method: "POST",
    headers: sbHeaders("return=minimal"),
    body: JSON.stringify(row),
  });
  let errBody = {}; if (!res.ok) { try { errBody = await res.json(); } catch (_) {} }
  return { ok: res.ok || res.status === 204, action: "inserted", body: errBody };
}

// Legacy helper still used by migrateFromUnitCard
async function upsertBatch(rows, conflictCol) {
  const BATCH = 50;
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    await sbFetch(`inventory_units?on_conflict=${conflictCol}`, "POST", chunk,
      "resolution=merge-duplicates,return=minimal");
    if (i + BATCH < rows.length) await sleep(200);
  }
}

// ── Build Supabase REST filter for a tab ─────────────────────────────────────
function tabFilter(tab) {
  if (tab === "All Active")           return `current_status=not.in.(Sold,Archived)`;
  if (tab === "Missing Required Data") return `or=(make.is.null,model.is.null,serial_pin_vin.is.null)`;
  const subStatusTabs = ["Recon Needed", "Ready for Photos"];
  if (subStatusTabs.includes(tab))   return `sub_status=eq.${encodeURIComponent(tab)}`;
  return `current_status=eq.${encodeURIComponent(tab)}`;
}

// ── Schema SQL (must be run manually in Supabase SQL Editor) ─────────────────
const SETUP_SQL = `-- Run this in your Supabase SQL Editor (Project: UCO / xjwpjuhmnljnoaglquqq)
ALTER TABLE public.inventory_units
  ADD COLUMN IF NOT EXISTS unit_card_id               text,
  ADD COLUMN IF NOT EXISTS airtable_record_id         text,
  ADD COLUMN IF NOT EXISTS stock_number               text,
  ADD COLUMN IF NOT EXISTS serial_pin_vin             text,
  ADD COLUMN IF NOT EXISTS make                       text,
  ADD COLUMN IF NOT EXISTS model                      text,
  ADD COLUMN IF NOT EXISTS year                       integer,
  ADD COLUMN IF NOT EXISTS equipment_type_name        text,
  ADD COLUMN IF NOT EXISTS equipment_family           text,
  ADD COLUMN IF NOT EXISTS current_status             text,
  ADD COLUMN IF NOT EXISTS sub_status                 text,
  ADD COLUMN IF NOT EXISTS location_lot_bay           text,
  ADD COLUMN IF NOT EXISTS acquisition_date           date,
  ADD COLUMN IF NOT EXISTS source_type                text,
  ADD COLUMN IF NOT EXISTS source_name                text,
  ADD COLUMN IF NOT EXISTS purchase_trade_value       numeric,
  ADD COLUMN IF NOT EXISTS transport_cost             numeric,
  ADD COLUMN IF NOT EXISTS other_costs                numeric,
  ADD COLUMN IF NOT EXISTS current_hours              numeric,
  ADD COLUMN IF NOT EXISTS condition                  text,
  ADD COLUMN IF NOT EXISTS est_recon_budget           numeric,
  ADD COLUMN IF NOT EXISTS target_list_price          numeric,
  ADD COLUMN IF NOT EXISTS general_notes              text,
  ADD COLUMN IF NOT EXISTS photo_urls                 jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS airtable_sync_status       text DEFAULT 'Not Synced',
  ADD COLUMN IF NOT EXISTS airtable_sync_error        text,
  ADD COLUMN IF NOT EXISTS last_synced_from_airtable_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_synced_to_airtable_at   timestamptz;

-- Unique indexes for upsert conflict resolution
CREATE UNIQUE INDEX IF NOT EXISTS inv_units_airtable_id_idx
  ON public.inventory_units(airtable_record_id)
  WHERE airtable_record_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS inv_units_stock_number_idx
  ON public.inventory_units(stock_number)
  WHERE stock_number IS NOT NULL;`;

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

    // ── MAKE/MODEL LOOKUP (waterfall — any authenticated user) ────────────────
    // These actions read from the public.make_model_lookup table in Supabase
    // and do NOT require admin role.

    if (action === "lookupFamilies") {
      const rows = await sbFetch("make_model_lookup?select=equipment_family&order=equipment_family.asc") || [];
      const families = [...new Set(rows.map(r => r.equipment_family).filter(Boolean))].sort();
      return Response.json({ families });
    }

    if (action === "lookupTypes") {
      const { family } = body;
      if (!family) return Response.json({ types: [] });
      const encoded = encodeURIComponent(family);
      const rows = await sbFetch(`make_model_lookup?equipment_family=eq.${encoded}&select=equipment_type&order=equipment_type.asc`) || [];
      const types = [...new Set(rows.map(r => r.equipment_type).filter(Boolean))].sort();
      return Response.json({ types });
    }

    if (action === "lookupMakes") {
      const { family, equipmentType } = body;
      if (!family || !equipmentType) return Response.json({ makes: [] });
      const rows = await sbFetch(`make_model_lookup?equipment_family=eq.${encodeURIComponent(family)}&equipment_type=eq.${encodeURIComponent(equipmentType)}&select=make&order=make.asc`) || [];
      const makes = [...new Set(rows.map(r => r.make).filter(Boolean))].sort();
      return Response.json({ makes });
    }

    if (action === "lookupModels") {
      const { family, equipmentType, make } = body;
      if (!family || !equipmentType || !make) return Response.json({ models: [] });
      const rows = await sbFetch(`make_model_lookup?equipment_family=eq.${encodeURIComponent(family)}&equipment_type=eq.${encodeURIComponent(equipmentType)}&make=eq.${encodeURIComponent(make)}&select=model,make_model_key&order=model.asc`) || [];
      return Response.json({ models: rows.filter(r => r.model) });
    }

    // ── SETUP SCHEMA ──────────────────────────────────────────────────────────
    if (action === "setupSchema") {
      return Response.json({ success: true, sql: SETUP_SQL });
    }

    // ── BACKFILL FIELDS (year / location / acquisition_date) from Airtable ────
    if (action === "backfillFields") {
      if (!AT_TOKEN) return Response.json({ error: "AIRTABLE_TOKEN not set" }, { status: 500 });

      // Only fetch SB records that have at least one null field we care about
      const sbNulls = await sbFetch(
        "inventory_units?or=(year.is.null,location_lot_bay.is.null,acquisition_date.is.null)&select=id,airtable_record_id,year,location_lot_bay,acquisition_date"
      ) || [];

      if (sbNulls.length === 0) {
        return Response.json({ success: true, checked: 0, year_updated: 0, location_updated: 0, acq_date_updated: 0, skipped: 0, errors: 0, errorList: [] });
      }

      // Build lookup: airtable_record_id → supabase row
      const sbMap = {};
      sbNulls.forEach(r => { if (r.airtable_record_id) sbMap[r.airtable_record_id] = r; });

      // Fetch all Airtable records
      const atRecords = await getAllAtRecords();

      let checked = 0, year_updated = 0, location_updated = 0, acq_date_updated = 0, skipped = 0, errCount = 0;
      const errorList = [];

      for (const atRec of atRecords) {
        const sbRow = sbMap[atRec.id];
        if (!sbRow) { skipped++; continue; } // no matching null-field SB record

        const f = atRec.fields || {};
        const patch = {};

        // Year — only patch if Supabase has null AND Airtable has a value
        if (!sbRow.year) {
          const yr = parseYear(pick(f, "Year", "Model Year", "model_year", "Year (Model Year)", "Yr"));
          if (yr) { patch.year = yr; year_updated++; }
        }
        // Location
        if (!sbRow.location_lot_bay) {
          const loc = pick(f, "Location / Bay / Position", "Location", "Bay / Position",
                           "Lot Location", "Current Location", "Bay", "Location/Bay/Position");
          if (loc) { patch.location_lot_bay = loc; location_updated++; }
        }
        // Acquisition date
        if (!sbRow.acquisition_date) {
          const raw = pick(f, "Acquisition Date", "Date Acquired", "Receive Date",
                           "Received Date", "Intake Date", "Date In", "Received") || atRec.createdTime;
          const dt = parseDate(raw);
          if (dt) { patch.acquisition_date = dt; acq_date_updated++; }
        }

        if (Object.keys(patch).length === 0) { skipped++; continue; }

        checked++;
        try {
          await sbFetch(`inventory_units?id=eq.${sbRow.id}`, "PATCH", patch, "return=minimal");
        } catch (e) {
          errCount++;
          errorList.push({ id: sbRow.id, airtable_id: atRec.id, error: e.message });
        }
        await sleep(60);
      }

      return Response.json({
        success: true,
        checked,
        year_updated,
        location_updated,
        acq_date_updated,
        skipped,
        errors: errCount,
        errorList,
      });
    }

    // ── GET STATS (admin panel) ───────────────────────────────────────────────
    if (action === "getStats") {
      const [ucAll, sbRows] = await Promise.all([
        getAllUcRecords(base44),
        sbFetch("inventory_units?select=id,airtable_record_id,airtable_sync_status"),
      ]);
      const sb = sbRows || [];
      return Response.json({
        unitCard: {
          total:  ucAll.length,
          linked: ucAll.filter(r => r.airtable_record_id).length,
          synced: ucAll.filter(r => r.airtable_sync_status === "Synced").length,
        },
        supabase: {
          total:  sb.length,
          linked: sb.filter(r => r.airtable_record_id).length,
          synced: sb.filter(r => r.airtable_sync_status === "Synced").length,
        },
      });
    }

    // ── MIGRATE FROM UNITCARD → inventory_units ───────────────────────────────
    if (action === "migrateFromUnitCard") {
      const ucAll = await getAllUcRecords(base44);
      if (ucAll.length === 0) {
        return Response.json({ success: true, total: 0, migrated: 0, skipped: 0, errors: 0, errorList: [] });
      }

      const withAt   = ucAll.filter(u => u.airtable_record_id).map(ucToRow);
      const noAtHasStock = ucAll.filter(u => !u.airtable_record_id && u.stock_number).map(ucToRow);
      const skipped  = ucAll.length - withAt.length - noAtHasStock.length;

      let migrated = 0, errors = 0;
      const errorList = [];

      // Upsert records with Airtable ID
      for (const row of withAt) {
        try {
          await upsertBatch([row], "airtable_record_id");
          migrated++;
        } catch (e) {
          errors++;
          errorList.push({ stock: row.stock_number, error: e.message });
        }
        await sleep(80);
      }

      // Upsert records without Airtable ID but with stock_number
      for (const row of noAtHasStock) {
        try {
          await upsertBatch([row], "stock_number");
          migrated++;
        } catch (e) {
          errors++;
          errorList.push({ stock: row.stock_number, error: e.message });
        }
        await sleep(80);
      }

      return Response.json({
        success: true,
        total: ucAll.length,
        migrated,
        skipped,
        errors,
        errorList,
        storage: "Supabase public.inventory_units",
      });
    }

    // ── IMPORT FROM AIRTABLE → inventory_units ────────────────────────────────
    if (action === "importFromAirtable") {
      if (!AT_TOKEN) return Response.json({ error: "AIRTABLE_TOKEN not set" }, { status: 500 });

      const atRecords = await getAllAtRecords();
      const rows = atRecords.map(atToRow);

      // Split by whether serial exists — serial_number has a unique constraint we can use
      const withSerial    = rows.filter(r => r.serial_number);
      const withoutSerial = rows.filter(r => !r.serial_number);

      let created = 0, errors = 0;
      const errorList = [];

      // ─ RECORDS WITH SERIAL: bulk upsert on serial_number unique constraint ─
      const serialResult = await bulkUpsertBySerial(withSerial);
      created += serialResult.ok;
      errors  += serialResult.errs.length;
      errorList.push(...serialResult.errs);

      // ─ RECORDS WITHOUT SERIAL: PATCH-then-INSERT per record ─
      for (const row of withoutSerial) {
        const r = await upsertNoSerial(row);
        if (r.ok) {
          created++;
        } else {
          errors++;
          const b = r.body || {};
          errorList.push({
            airtable_id: row.airtable_record_id,
            stock:   row.stock_number,
            label:   [row.make, row.model].filter(Boolean).join(" ") || "—",
            http_status: b.status,
            code:    b.code,
            error:   b.message || `HTTP error`,
            details: b.details,
            hint:    b.hint,
          });
        }
        await sleep(80);
      }

      return Response.json({
        success: true,
        total:   atRecords.length,
        withSerial:    withSerial.length,
        withoutSerial: withoutSerial.length,
        created,
        errors,
        errorList,
        sampleRow: rows[0] || null,
        storage: "Supabase public.inventory_units",
      });
    }

    // ── INVENTORY STATS for UsedInventory page ────────────────────────────────
    if (action === "getInventoryStats") {
      const rows = await sbFetch("inventory_units?select=current_status,purchase_trade_value,est_recon_budget") || [];
      return Response.json({
        active:     rows.filter(r => !["Sold", "Archived"].includes(r.current_status)).length,
        inRecon:    rows.filter(r => r.current_status === "In Recon").length,
        listed:     rows.filter(r => r.current_status === "Listed").length,
        sold:       rows.filter(r => r.current_status === "Sold").length,
        totalCost:  rows.reduce((s, r) => s + (parseFloat(r.purchase_trade_value) || 0), 0),
        totalRecon: rows.reduce((s, r) => s + (parseFloat(r.est_recon_budget) || 0), 0),
      });
    }

    // ── LIST UNITS ────────────────────────────────────────────────────────────
    if (action === "listUnits") {
      const { tab = "All Active", search = "", limit = 300, offset = 0 } = body;
      const filter = tabFilter(tab);
      const path = `inventory_units?select=*&limit=${limit}&offset=${offset}&order=stock_number.asc&${filter}`;
      let units = await sbFetch(path) || [];

      // Client-side search
      if (search.trim()) {
        const q = search.toLowerCase();
        units = units.filter(u =>
          (u.stock_number || "").toLowerCase().includes(q) ||
          (u.make || "").toLowerCase().includes(q) ||
          (u.model || "").toLowerCase().includes(q) ||
          (u.serial_pin_vin || "").toLowerCase().includes(q) ||
          (u.equipment_type_name || "").toLowerCase().includes(q)
        );
      }

      return Response.json({ units, total: units.length });
    }

    // ── GET UNIT ──────────────────────────────────────────────────────────────
    if (action === "getUnit") {
      const { id } = body;
      if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
      const result = await sbFetch(`inventory_units?id=eq.${id}&select=*&limit=1`) || [];
      const unit = result[0] || null;
      if (!unit) return Response.json({ error: "Unit not found" }, { status: 404 });
      return Response.json({ unit });
    }

    // ── CREATE UNIT ───────────────────────────────────────────────────────────
    if (action === "createUnit") {
      const { data } = body;
      if (!data || typeof data !== "object") {
        return Response.json({ error: "Missing data" }, { status: 400 });
      }
      // Strip system-managed columns — DB assigns id/timestamps
      const row = { ...data };
      delete row.id;
      delete row.created_at;
      delete row.updated_at;

      const inserted = await sbFetch("inventory_units", "POST", row, "return=representation");
      const unit = Array.isArray(inserted) ? inserted[0] : inserted;
      return Response.json({ unit });
    }

    // ── UPDATE UNIT ───────────────────────────────────────────────────────────
    if (action === "updateUnit") {
      const { id, data } = body;
      if (!id || !data) return Response.json({ error: "Missing id or data" }, { status: 400 });

      // Strip system/read-only fields
      const safe = { ...data };
      delete safe.id;
      delete safe.created_at;
      delete safe.airtable_record_id;
      delete safe.unit_card_id;

      await sbFetch(`inventory_units?id=eq.${id}`, "PATCH", safe, "return=minimal");
      return Response.json({ success: true });
    }

    // ── BULK UPDATE UNITS ───────────────────────────────────────────────
    if (action === "bulkUpdateUnits") {
      const { ids, updates, notes_mode = "append" } = body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return Response.json({ error: "No ids provided" }, { status: 400 });
      }

      // Only allow safe text/display columns in bulk edit
      const ALLOWED = [
        "current_status", "sub_status", "location_lot_bay", "condition",
        "photo_status", "equipment_type_name", "equipment_family",
        "source_type", "airtable_sync_status",
      ];
      const patch = {};
      for (const f of ALLOWED) {
        if (updates[f] !== undefined && updates[f] !== null && updates[f] !== "") {
          patch[f] = updates[f];
        }
      }

      // Handle notes separately (replace vs append)
      const notesValue = updates.general_notes;
      let currentNotesMap = {};
      if (notesValue !== undefined && notesValue !== null && notesValue !== "") {
        if (notes_mode === "append") {
          // Fetch current notes for all selected ids in one query
          const idsCsv = ids.join(",");
          const existing = await sbFetch(`inventory_units?id=in.(${idsCsv})&select=id,general_notes`);
          if (Array.isArray(existing)) {
            existing.forEach(r => { currentNotesMap[r.id] = r.general_notes || ""; });
          }
        } else {
          patch.general_notes = notesValue;
        }
      }

      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      let updated = 0, failed = 0;
      const errors = [];

      for (const id of ids) {
        const unitPatch = { ...patch };
        if (notesValue && notes_mode === "append") {
          const existing = currentNotesMap[id] || "";
          unitPatch.general_notes = existing
            ? `${existing}\n[${timestamp}]: ${notesValue}`
            : `[${timestamp}]: ${notesValue}`;
        }

        const res = await fetch(`${SB_URL}/rest/v1/inventory_units?id=eq.${id}`, {
          method: "PATCH",
          headers: sbHeaders("return=minimal"),
          body: JSON.stringify(unitPatch),
        });

        if (res.ok || res.status === 204) {
          updated++;
        } else {
          failed++;
          let errBody = {}; try { errBody = await res.json(); } catch (_) {}
          errors.push({ id, error: errBody.message || `HTTP ${res.status}` });
        }
        await sleep(50);
      }

      return Response.json({ updated, failed, skipped: 0, errors });
    }

    // ── GET ALL UNITS (no tab filter — for dashboard) ───────────────────────
    if (action === "getAllUnits") {
      const { search = "", limit = 2000 } = body;
      let units = await sbFetch(`inventory_units?select=*&limit=${limit}&order=stock_number.asc`) || [];
      if (search.trim()) {
        const q = search.toLowerCase();
        units = units.filter(u =>
          (u.stock_number || "").toLowerCase().includes(q) ||
          (u.make || "").toLowerCase().includes(q) ||
          (u.model || "").toLowerCase().includes(q) ||
          (u.serial_pin_vin || "").toLowerCase().includes(q)
        );
      }
      return Response.json({ units, total: units.length });
    }

    // ── DELETE UNIT from inventory_units ──────────────────────────────────
    if (action === "deleteUnit") {
      const { id } = body;
      if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
      await sbFetch(`inventory_units?id=eq.${id}`, "DELETE", null, "return=minimal");
      return Response.json({ success: true });
    }

    // ── FIX EQUIPMENT TYPE NAMES → canonical EquipmentType names ────────────
    if (action === "fixEquipmentTypes") {
      function tokenize(s) {
        return (s || "").toLowerCase().split(/[\s\/\-,]+/).filter(w => w.length > 2);
      }
      function overlapScore(a, b) {
        const wa = tokenize(a), wb = tokenize(b);
        if (!wa.length || !wb.length) return 0;
        const overlap = wa.filter(w => wb.some(x => x.includes(w) || w.includes(x)));
        return overlap.length / Math.max(wa.length, wb.length);
      }

      const etRecords = await base44.asServiceRole.entities.EquipmentType.list("name", 500);
      const etNames = (etRecords || []).map(t => t.name).filter(Boolean);
      if (etNames.length === 0) return Response.json({ error: "No EquipmentType records found" }, { status: 400 });

      const units = await sbFetch("inventory_units?select=id,equipment_type_name") || [];

      let updated = 0, skipped = 0, noMatch = 0;
      const changes = [];

      for (const unit of units) {
        const current = (unit.equipment_type_name || "").trim();
        if (!current) { noMatch++; continue; }

        // Exact match (case-insensitive)
        const exactMatch = etNames.find(n => n.toLowerCase() === current.toLowerCase());
        if (exactMatch) {
          if (exactMatch !== current) {
            await sbFetch(`inventory_units?id=eq.${unit.id}`, "PATCH", { equipment_type_name: exactMatch }, "return=minimal");
            changes.push({ from: current, to: exactMatch });
            updated++;
          } else {
            skipped++;
          }
          continue;
        }

        // Fuzzy word-overlap match
        let bestScore = 0, bestName = null;
        for (const name of etNames) {
          const score = overlapScore(name, current);
          if (score > bestScore) { bestScore = score; bestName = name; }
        }

        if (bestScore >= 0.4 && bestName) {
          await sbFetch(`inventory_units?id=eq.${unit.id}`, "PATCH", { equipment_type_name: bestName }, "return=minimal");
          changes.push({ from: current, to: bestName, score: Math.round(bestScore * 100) + "%" });
          updated++;
        } else {
          noMatch++;
          changes.push({ from: current, to: null, unmatched: true });
        }
        await sleep(50);
      }

      return Response.json({ success: true, total: units.length, updated, skipped, noMatch, changes });
    }

    // ── TEST SINGLE RECORD (diagnostics) ────────────────────────────────────
    if (action === "testSingleRecord") {
      if (!AT_TOKEN) return Response.json({ error: "AIRTABLE_TOKEN not set" }, { status: 500 });
      // Fetch first Airtable record and attempt a single upsert
      const data = await atFetch("?pageSize=1");
      const atRec = data.records?.[0];
      if (!atRec) return Response.json({ error: "No Airtable records found" }, { status: 404 });
      const row = atToRow(atRec);
      const res = await fetch(
        `${SB_URL}/rest/v1/inventory_units?on_conflict=airtable_record_id`,
        {
          method: "POST",
          headers: sbHeaders("resolution=merge-duplicates,return=representation"),
          body: JSON.stringify([row]),
        }
      );
      const resText = await res.text();
      let resBody;
      try { resBody = JSON.parse(resText); } catch (_) { resBody = resText; }
      return Response.json({
        success: res.ok || res.status === 204,
        http_status: res.status,
        mapped_row: row,
        supabase_response: resBody,
      });
    }

    // ── REFRESH PHOTO URLS from Airtable ────────────────────────────────────
    if (action === "refreshPhotoUrls") {
      if (!AT_TOKEN) return Response.json({ error: "AIRTABLE_TOKEN not set" }, { status: 500 });

      // Get all SB rows that have an airtable_record_id
      const sbRows = await sbFetch(
        "inventory_units?select=id,airtable_record_id,stock_number&airtable_record_id=not.is.null"
      ) || [];
      const sbMap = {};
      sbRows.forEach(r => { sbMap[r.airtable_record_id] = r; });

      // Pull all AT records
      const atRecords = await getAllAtRecords();

      let checked = 0, refreshed = 0, skipped = 0, failed = 0;
      const errorList = [];

      // Known Airtable photo field names (the primary one has a typo)
      const PHOTO_FIELDS = ["Unit Umage (int)", "Unit Image (int)", "Unit Image", "Photos", "Attachments", "Images"];

      for (const atRec of atRecords) {
        const sbRow = sbMap[atRec.id];
        if (!sbRow) { skipped++; continue; }

        const f = atRec.fields || {};

        // Find whichever photo field has data
        let imgs = [];
        for (const fieldName of PHOTO_FIELDS) {
          if (Array.isArray(f[fieldName]) && f[fieldName].length > 0) {
            imgs = f[fieldName];
            break;
          }
        }

        if (imgs.length === 0) { skipped++; continue; }

        // Extract best URL per image — prefer large thumbnail for speed, fall back to original
        const urls = imgs.map(img => {
          if (typeof img === "string") return img;
          return (
            img.thumbnails?.large?.url ||
            img.url ||
            img.thumbnails?.full?.url ||
            img.thumbnails?.small?.url ||
            null
          );
        }).filter(Boolean);

        if (urls.length === 0) { skipped++; continue; }

        checked++;
        try {
          await sbFetch(
            `inventory_units?id=eq.${sbRow.id}`,
            "PATCH",
            { photo_urls: urls, last_synced_from_airtable_at: new Date().toISOString() },
            "return=minimal"
          );
          refreshed++;
        } catch (e) {
          failed++;
          errorList.push({ airtable_id: atRec.id, stock: sbRow.stock_number, error: e.message });
        }
        await sleep(60);
      }

      return Response.json({ success: true, total: atRecords.length, checked, refreshed, skipped, failed, errorList });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});