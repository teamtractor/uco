/**
 * recon.js — single Supabase data-access module for the U Command recon domain.
 *
 * This is the ONE data-access path for the in-scope recon tables in the Supabase
 * `UCO` project. Every recon read/write should go through this module.
 *
 * READ vs WRITE split (the recon tables are locked READ-ONLY for the anon key):
 *   • READS  go directly through the anon `supabase` client below (SELECT is permitted).
 *   • WRITES cannot use the anon key. Every insert/update/delete is routed to a
 *     service-role Base44 server function:
 *       - inventory_units  → `supabaseInventory` (createUnit / updateUnit / deleteUnit)
 *       - all other recon tables → `reconWrite` (generic op/table/payload)
 *     The service-role key lives only on the server; it is never imported here.
 *
 * Scope guardrail: this module only touches the recon tables listed below. It must
 * never reference dd_*, dms_*, deal_*, a08_*, customers, lenders, finance_programs,
 * or any other non-recon table.
 *
 * In-scope tables (13):
 *   1. inventory_units           (uuid PK)        — units / inventory
 *   2. evaluations               (bigint PK)      — evaluation header per unit
 *   3. inspection_results        (bigint PK)      — per-checkpoint findings
 *   4. workplans                 (bigint PK)      — recon work order header
 *   5. workplan_line_items       (bigint PK)      — work order lines (parts/labor/outsource folded in)
 *   6. workplan_approvals        (bigint PK)      — approval snapshots
 *   7. final_qa                  (bigint PK)      — merged QC + sales release
 *   8. unit_process_status       (bigint PK)      — 10-step pipeline tracker
 *   9. equipment_templates       (uuid PK)        — equipment type templates
 *  10. equipment_template_fields (uuid PK)        — template field definitions
 *  11. checkin_records           (bigint PK)      — check-in records
 *  12. receiving_records         (bigint PK)      — receiving records
 *  13. inspection_checkpoints    (bigint PK)      — inspection library (read-only here)
 *
 * Keying note: the recon-flow tables (evaluations, inspection_results, workplans,
 * final_qa, unit_process_status, checkin_records, receiving_records) key units by a
 * TEXT `unit_card_id` (with denormalized `stock_number`), NOT by inventory_units.id.
 * There are no DB FK constraints from those tables to inventory_units — join by
 * unit_card_id / stock_number text matching.
 */

import { createClient } from '@supabase/supabase-js';
import { base44 } from './base44Client';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    '[recon] Missing Supabase env vars. Define VITE_SUPABASE_URL and ' +
      'VITE_SUPABASE_ANON_KEY in .env.local (base project URL + anon/publishable key only — ' +
      'never the service-role key, secret key, or DB connection string in client code).'
  );
}

/**
 * The single shared Supabase client for the recon domain.
 * @type {import('@supabase/supabase-js').SupabaseClient}
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* -------------------------------------------------------------------------- */
/* Internal helpers                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Unwrap a Supabase single-or-list response, throwing on error.
 * @template T
 * @param {{ data: T, error: import('@supabase/supabase-js').PostgrestError | null }} res
 * @returns {T}
 */
function unwrap(res) {
  if (res.error) {
    throw new Error(`[recon] ${res.error.message}`);
  }
  return res.data;
}

/**
 * Common list options applied to read queries.
 * @typedef {Object} ListOptions
 * @property {Record<string, any>} [match]      Equality filters: { column: value }.
 * @property {string}              [orderBy]    Column to order by.
 * @property {boolean}             [ascending]  Order direction (default true).
 * @property {number}              [limit]      Max rows to return.
 * @property {string}              [select]     Column projection (default '*').
 */

/**
 * Run a SELECT against a table with the common ListOptions surface.
 * @param {string} table
 * @param {ListOptions} [opts]
 * @returns {Promise<any[]>}
 */
async function selectFrom(table, opts = {}) {
  const { match, orderBy, ascending = true, limit, select = '*' } = opts;
  let query = supabase.from(table).select(select);
  if (match) query = query.match(match);
  if (orderBy) query = query.order(orderBy, { ascending });
  if (limit != null) query = query.limit(limit);
  return unwrap(await query);
}

/**
 * Read a single row by primary key, or null if not found.
 * @param {string} table
 * @param {string|number} id
 * @param {string} [select]
 * @returns {Promise<any|null>}
 */
async function getById(table, id, select = '*') {
  return unwrap(await supabase.from(table).select(select).eq('id', id).maybeSingle());
}

/* -------------------------------------------------------------------------- */
/* Server-side write path                                                      */
/*                                                                             */
/* The anon client cannot write (tables are read-only for anon). All mutations */
/* are routed to a service-role Base44 function. These helpers wrap that call. */
/* -------------------------------------------------------------------------- */

/**
 * Invoke a Base44 server function and return its JSON body, throwing on error.
 * @param {string} functionName
 * @param {Record<string, any>} body
 * @returns {Promise<any>}
 */
async function invokeServer(functionName, body) {
  const res = await base44.functions.invoke(functionName, body);
  // base44 SDK returns { data } on success; tolerate a bare payload too.
  const payload = res && res.data !== undefined ? res.data : res;
  if (payload && payload.error) {
    throw new Error(`[recon] ${functionName}: ${payload.error}`);
  }
  return payload;
}

/**
 * Insert one row via the generic reconWrite server function; returns the created row.
 * @param {string} table
 * @param {Record<string, any>} payload
 * @returns {Promise<any>}
 */
async function insertOne(table, payload) {
  const { rows } = await invokeServer('reconWrite', { op: 'insert', table, payload });
  return rows && rows.length ? rows[0] : null;
}

/**
 * Insert many rows via reconWrite; returns the created rows.
 * @param {string} table
 * @param {Record<string, any>[]} rows
 * @returns {Promise<any[]>}
 */
async function insertMany(table, rows) {
  const res = await invokeServer('reconWrite', { op: 'insert', table, payload: rows });
  return res.rows || [];
}

/**
 * Update a row by primary key via reconWrite; returns the updated row.
 * @param {string} table
 * @param {string|number} id
 * @param {Record<string, any>} patch
 * @returns {Promise<any>}
 */
async function updateById(table, id, patch) {
  const { rows } = await invokeServer('reconWrite', { op: 'update', table, id, patch });
  return rows && rows.length ? rows[0] : null;
}

/**
 * Delete a row by primary key via reconWrite.
 * @param {string} table
 * @param {string|number} id
 * @returns {Promise<{success: boolean}>}
 */
async function deleteById(table, id) {
  return invokeServer('reconWrite', { op: 'delete', table, id });
}

/* -------------------------------------------------------------------------- */
/* Row typedefs (key columns; see Supabase UCO schema for the full set)        */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {Object} InventoryUnit
 * @property {string} id                 uuid PK
 * @property {string} store_id           uuid
 * @property {string|null} template_id   uuid -> equipment_templates.id
 * @property {string} stock_number
 * @property {string|null} serial_number
 * @property {string} status
 * @property {string} condition_type
 * @property {number|null} model_year
 * @property {string|null} make
 * @property {string|null} model
 * @property {string|null} series
 * @property {number|null} hp
 * @property {number|null} landed_cost_cents
 * @property {number|null} msrp_cents
 * @property {string} currency
 * @property {Object} listing_status     jsonb
 * @property {string|null} airtable_record_id
 * @property {string|null} current_status
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} Evaluation
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id        text key to the unit
 * @property {string|null} stock_number
 * @property {number|null} checkin_record_id  -> checkin_records.id
 * @property {string|null} evaluating_technician
 * @property {string|null} status
 * @property {number|null} total_checkpoints
 * @property {number|null} pass_count
 * @property {number|null} overall_score
 * @property {string|null} overall_rating
 * @property {boolean|null} safety_fail
 * @property {string|null} completed_at
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} InspectionResult
 * @property {number} id                  bigint PK
 * @property {number} evaluation_id       -> evaluations.id
 * @property {string} unit_card_id
 * @property {string} module_key          mirrors inspection_checkpoints.module_key (text, no FK)
 * @property {string} item_key            mirrors inspection_checkpoints.item_key (text, no FK)
 * @property {string} system_area
 * @property {string} item_name
 * @property {boolean|null} is_safety_item
 * @property {string} rating
 * @property {string|null} severity
 * @property {string|null} recommended_action
 * @property {string} created_at
 */

/**
 * @typedef {Object} Workplan
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id
 * @property {string|null} stock_number
 * @property {number|null} evaluation_id  -> evaluations.id
 * @property {string|null} status
 * @property {number|null} total_recon_estimate
 * @property {number|null} acquisition_cost
 * @property {number|null} target_retail_price
 * @property {number|null} projected_margin
 * @property {string|null} go_nogo_recommendation
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} WorkplanLineItem
 * @property {number} id                  bigint PK
 * @property {number} workplan_id         -> workplans.id
 * @property {number|null} inspection_result_id  -> inspection_results.id
 * @property {number} line_number
 * @property {string} system_area
 * @property {string} finding_summary
 * @property {string} recommended_action
 * @property {string} priority
 * @property {string} service_domain
 * @property {number|null} labor_hours_estimate
 * @property {number|null} labor_rate     per-line rate (DB default 65.00 — read it, do not hardcode)
 * @property {Object[]} parts_list        jsonb
 * @property {boolean|null} outsource_required
 * @property {string|null} approval_status
 * @property {string|null} execution_status
 * @property {boolean|null} parts_ordered
 * @property {boolean|null} parts_received
 * @property {boolean|null} parts_kitted
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} WorkplanApproval
 * @property {number} id                  bigint PK
 * @property {number} workplan_id         -> workplans.id
 * @property {string} approved_by
 * @property {string|null} approval_date
 * @property {number|null} total_lines
 * @property {number|null} original_estimate
 * @property {number|null} approved_estimate
 * @property {string|null} decision_notes
 * @property {string} created_at
 */

/**
 * @typedef {Object} FinalQA
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id
 * @property {number|null} workplan_id    -> workplans.id
 * @property {number|null} evaluation_id  -> evaluations.id
 * @property {boolean|null} all_criteria_met
 * @property {boolean|null} qa_signed_off
 * @property {string|null} qa_signed_by
 * @property {number|null} final_retail_price
 * @property {number|null} total_investment
 * @property {number|null} actual_margin
 * @property {string|null} completed_at
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} UnitProcessStatus
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id
 * @property {string|null} stock_number
 * @property {number|null} current_step
 * @property {string|null} current_step_name
 * @property {string|null} current_status
 * @property {string|null} blocked_reason
 * @property {boolean|null} priority_flag
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} EquipmentTemplate
 * @property {string} id                  uuid PK
 * @property {string} code
 * @property {string} name
 * @property {string} category
 * @property {string|null} manufacturer
 * @property {boolean} is_active
 * @property {number} version
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} EquipmentTemplateField
 * @property {string} id                  uuid PK
 * @property {string} template_id         -> equipment_templates.id
 * @property {string} field_key
 * @property {string} label
 * @property {string} data_type
 * @property {boolean} is_required
 * @property {number} sort_order
 * @property {string|null} unit_of_measure
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} CheckinRecord
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id
 * @property {string|null} stock_number
 * @property {string|null} make
 * @property {string|null} model
 * @property {number|null} year
 * @property {string|null} serial_number
 * @property {string|null} equipment_type
 * @property {string|null} primary_service_domain
 * @property {string|null} recon_complexity_tier
 * @property {string|null} checkin_report_status
 * @property {string|null} checked_in_by
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} ReceivingRecord
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id
 * @property {string|null} stock_number
 * @property {string|null} transport_type
 * @property {string|null} carrier_name
 * @property {string|null} bol_number
 * @property {boolean|null} transport_damage_found
 * @property {string|null} staging_location
 * @property {string|null} received_by
 * @property {string} created_at
 */

/**
 * @typedef {Object} InspectionCheckpoint
 * @property {number} id                  bigint PK
 * @property {string} module_key          -> inspection_modules.module_key
 * @property {string} item_key
 * @property {string} system_area
 * @property {string} item_name
 * @property {number} display_order
 * @property {boolean|null} is_safety_item
 * @property {string|null} rating_options comma-delimited text (default 'Pass,Repair,Replace,N/A')
 * @property {boolean|null} is_active
 */

/* -------------------------------------------------------------------------- */
/* 1. inventory_units                                                          */
/* -------------------------------------------------------------------------- */

/** @param {ListOptions} [opts] @returns {Promise<InventoryUnit[]>} */
export const listInventoryUnits = (opts) => selectFrom('inventory_units', opts);

/** @param {string} id @returns {Promise<InventoryUnit|null>} */
export const getInventoryUnit = (id) => getById('inventory_units', id);

/** @param {string} stockNumber @returns {Promise<InventoryUnit|null>} */
export const getInventoryUnitByStock = async (stockNumber) =>
  unwrap(await supabase.from('inventory_units').select('*').eq('stock_number', stockNumber).maybeSingle());

/*
 * inventory_units WRITES route through the dedicated `supabaseInventory` server
 * function (service-role), NOT the generic reconWrite. It strips read-only identity
 * columns (id, created_at, airtable_record_id, unit_card_id) on its side.
 */

/** @param {Partial<InventoryUnit>} payload @returns {Promise<InventoryUnit>} */
export const createInventoryUnit = async (payload) => {
  const { unit } = await invokeServer('supabaseInventory', { action: 'createUnit', data: payload });
  return unit;
};

/** @param {string} id @param {Partial<InventoryUnit>} patch @returns {Promise<InventoryUnit|null>} */
export const updateInventoryUnit = async (id, patch) => {
  await invokeServer('supabaseInventory', { action: 'updateUnit', id, data: patch });
  return getInventoryUnit(id); // re-read the updated row via the anon client
};

/** @param {string} id @returns {Promise<{success: boolean}>} */
export const deleteInventoryUnit = (id) =>
  invokeServer('supabaseInventory', { action: 'deleteUnit', id });

/** Pull latest photos from Airtable into inventory_units (service-role sync). */
export const refreshInventoryPhotos = () =>
  invokeServer('supabaseInventory', { action: 'refreshPhotoUrls' });

/* ── Page read helpers (anon client; mirror the supabaseInventory read actions) ── */

const INVENTORY_SUB_STATUS_TABS = ['Recon Needed', 'Ready for Photos'];

/**
 * Match a unit against a free-text search across the common identity fields.
 * Mirrors the server-side `listUnits` / `getAllUnits` search.
 */
function inventoryMatchesSearch(u, q) {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    (u.stock_number || '').toLowerCase().includes(needle) ||
    (u.make || '').toLowerCase().includes(needle) ||
    (u.model || '').toLowerCase().includes(needle) ||
    (u.serial_pin_vin || '').toLowerCase().includes(needle) ||
    (u.equipment_type_name || '').toLowerCase().includes(needle)
  );
}

/**
 * List inventory units for a UsedInventory status tab, with optional search.
 * Tab filtering mirrors the server `tabFilter`; search is applied client-side.
 * @param {string} [tab='All Active']
 * @param {string} [search='']
 * @returns {Promise<InventoryUnit[]>}
 */
export const listInventoryUnitsForTab = async (tab = 'All Active', search = '') => {
  let query = supabase.from('inventory_units').select('*').order('stock_number', { ascending: true });
  if (tab === 'All Active') {
    query = query.not('current_status', 'in', '(Sold,Archived)');
  } else if (tab === 'Missing Required Data') {
    query = query.or('make.is.null,model.is.null,serial_pin_vin.is.null');
  } else if (INVENTORY_SUB_STATUS_TABS.includes(tab)) {
    query = query.eq('sub_status', tab);
  } else {
    query = query.eq('current_status', tab);
  }
  const units = unwrap(await query) || [];
  return search.trim() ? units.filter((u) => inventoryMatchesSearch(u, search.trim())) : units;
};

/**
 * All inventory units (no tab filter — Dashboard), with optional client-side search.
 * @param {string} [search='']
 * @returns {Promise<InventoryUnit[]>}
 */
export const getAllInventoryUnits = async (search = '') => {
  const units = unwrap(
    await supabase.from('inventory_units').select('*').order('stock_number', { ascending: true }),
  ) || [];
  return search.trim() ? units.filter((u) => inventoryMatchesSearch(u, search.trim())) : units;
};

/**
 * Aggregate inventory stats for the UsedInventory dashboard cards.
 * Mirrors the server `getInventoryStats` action.
 * @returns {Promise<{active:number,inRecon:number,listed:number,sold:number,totalCost:number,totalRecon:number}>}
 */
export const getInventoryStats = async () => {
  const rows = unwrap(
    await supabase
      .from('inventory_units')
      .select('current_status,purchase_trade_value,est_recon_budget'),
  ) || [];
  return {
    active: rows.filter((r) => !['Sold', 'Archived'].includes(r.current_status)).length,
    inRecon: rows.filter((r) => r.current_status === 'In Recon').length,
    listed: rows.filter((r) => r.current_status === 'Listed').length,
    sold: rows.filter((r) => r.current_status === 'Sold').length,
    totalCost: rows.reduce((s, r) => s + (parseFloat(r.purchase_trade_value) || 0), 0),
    totalRecon: rows.reduce((s, r) => s + (parseFloat(r.est_recon_budget) || 0), 0),
  };
};

/* -------------------------------------------------------------------------- */
/* 2. evaluations                                                              */
/* -------------------------------------------------------------------------- */

/** @param {ListOptions} [opts] @returns {Promise<Evaluation[]>} */
export const listEvaluations = (opts) => selectFrom('evaluations', opts);

/** @param {number} id @returns {Promise<Evaluation|null>} */
export const getEvaluation = (id) => getById('evaluations', id);

/** @param {string} unitCardId @returns {Promise<Evaluation[]>} */
export const getEvaluationsByUnit = (unitCardId) =>
  selectFrom('evaluations', { match: { unit_card_id: unitCardId }, orderBy: 'created_at', ascending: false });

/** @param {Partial<Evaluation>} payload @returns {Promise<Evaluation>} */
export const createEvaluation = (payload) => insertOne('evaluations', payload);

/** @param {number} id @param {Partial<Evaluation>} patch @returns {Promise<Evaluation>} */
export const updateEvaluation = (id, patch) => updateById('evaluations', id, patch);

/* -------------------------------------------------------------------------- */
/* 3. inspection_results                                                       */
/* -------------------------------------------------------------------------- */

/** @param {number} evaluationId @returns {Promise<InspectionResult[]>} */
export const getInspectionResultsByEvaluation = (evaluationId) =>
  selectFrom('inspection_results', { match: { evaluation_id: evaluationId }, orderBy: 'id' });

/** @param {string} unitCardId @returns {Promise<InspectionResult[]>} */
export const getInspectionResultsByUnit = (unitCardId) =>
  selectFrom('inspection_results', { match: { unit_card_id: unitCardId }, orderBy: 'id' });

/** @param {Partial<InspectionResult>} payload @returns {Promise<InspectionResult>} */
export const createInspectionResult = (payload) => insertOne('inspection_results', payload);

/** @param {Partial<InspectionResult>[]} rows @returns {Promise<InspectionResult[]>} */
export const createInspectionResults = (rows) => insertMany('inspection_results', rows);

/** @param {number} id @param {Partial<InspectionResult>} patch @returns {Promise<InspectionResult>} */
export const updateInspectionResult = (id, patch) => updateById('inspection_results', id, patch);

/* -------------------------------------------------------------------------- */
/* 4. workplans                                                                */
/* -------------------------------------------------------------------------- */

/** @param {ListOptions} [opts] @returns {Promise<Workplan[]>} */
export const listWorkplans = (opts) => selectFrom('workplans', opts);

/** @param {number} id @returns {Promise<Workplan|null>} */
export const getWorkplan = (id) => getById('workplans', id);

/** @param {string} unitCardId @returns {Promise<Workplan[]>} */
export const getWorkplansByUnit = (unitCardId) =>
  selectFrom('workplans', { match: { unit_card_id: unitCardId }, orderBy: 'created_at', ascending: false });

/** @param {Partial<Workplan>} payload @returns {Promise<Workplan>} */
export const createWorkplan = (payload) => insertOne('workplans', payload);

/** @param {number} id @param {Partial<Workplan>} patch @returns {Promise<Workplan>} */
export const updateWorkplan = (id, patch) => updateById('workplans', id, patch);

/* -------------------------------------------------------------------------- */
/* 5. workplan_line_items                                                      */
/* -------------------------------------------------------------------------- */

/** @param {number} workplanId @returns {Promise<WorkplanLineItem[]>} */
export const getWorkplanLineItems = (workplanId) =>
  selectFrom('workplan_line_items', { match: { workplan_id: workplanId }, orderBy: 'line_number' });

/** @param {number} id @returns {Promise<WorkplanLineItem|null>} */
export const getWorkplanLineItem = (id) => getById('workplan_line_items', id);

/** @param {Partial<WorkplanLineItem>} payload @returns {Promise<WorkplanLineItem>} */
export const createWorkplanLineItem = (payload) => insertOne('workplan_line_items', payload);

/** @param {Partial<WorkplanLineItem>[]} rows @returns {Promise<WorkplanLineItem[]>} */
export const createWorkplanLineItems = (rows) => insertMany('workplan_line_items', rows);

/** @param {number} id @param {Partial<WorkplanLineItem>} patch @returns {Promise<WorkplanLineItem>} */
export const updateWorkplanLineItem = (id, patch) => updateById('workplan_line_items', id, patch);

/* -------------------------------------------------------------------------- */
/* 6. workplan_approvals                                                       */
/* -------------------------------------------------------------------------- */

/** @param {number} workplanId @returns {Promise<WorkplanApproval[]>} */
export const getWorkplanApprovals = (workplanId) =>
  selectFrom('workplan_approvals', { match: { workplan_id: workplanId }, orderBy: 'approval_date', ascending: false });

/** @param {Partial<WorkplanApproval>} payload @returns {Promise<WorkplanApproval>} */
export const createWorkplanApproval = (payload) => insertOne('workplan_approvals', payload);

/* -------------------------------------------------------------------------- */
/* 7. final_qa                                                                 */
/* -------------------------------------------------------------------------- */

/** @param {string} unitCardId @returns {Promise<FinalQA[]>} */
export const getFinalQAByUnit = (unitCardId) =>
  selectFrom('final_qa', { match: { unit_card_id: unitCardId }, orderBy: 'created_at', ascending: false });

/** @param {number} workplanId @returns {Promise<FinalQA[]>} */
export const getFinalQAByWorkplan = (workplanId) =>
  selectFrom('final_qa', { match: { workplan_id: workplanId }, orderBy: 'created_at', ascending: false });

/** @param {number} id @returns {Promise<FinalQA|null>} */
export const getFinalQA = (id) => getById('final_qa', id);

/** @param {Partial<FinalQA>} payload @returns {Promise<FinalQA>} */
export const createFinalQA = (payload) => insertOne('final_qa', payload);

/** @param {number} id @param {Partial<FinalQA>} patch @returns {Promise<FinalQA>} */
export const updateFinalQA = (id, patch) => updateById('final_qa', id, patch);

/* -------------------------------------------------------------------------- */
/* 8. unit_process_status                                                      */
/* -------------------------------------------------------------------------- */

/** @param {ListOptions} [opts] @returns {Promise<UnitProcessStatus[]>} */
export const listUnitProcessStatus = (opts) => selectFrom('unit_process_status', opts);

/** @param {string} unitCardId @returns {Promise<UnitProcessStatus|null>} */
export const getUnitProcessStatusByUnit = async (unitCardId) =>
  unwrap(
    await supabase.from('unit_process_status').select('*').eq('unit_card_id', unitCardId).maybeSingle()
  );

/** @param {Partial<UnitProcessStatus>} payload @returns {Promise<UnitProcessStatus>} */
export const createUnitProcessStatus = (payload) => insertOne('unit_process_status', payload);

/** @param {number} id @param {Partial<UnitProcessStatus>} patch @returns {Promise<UnitProcessStatus>} */
export const updateUnitProcessStatus = (id, patch) => updateById('unit_process_status', id, patch);

/* -------------------------------------------------------------------------- */
/* 9. equipment_templates                                                      */
/* -------------------------------------------------------------------------- */

/** @param {ListOptions} [opts] @returns {Promise<EquipmentTemplate[]>} */
export const listEquipmentTemplates = (opts) => selectFrom('equipment_templates', opts);

/** @param {string} id @returns {Promise<EquipmentTemplate|null>} */
export const getEquipmentTemplate = (id) => getById('equipment_templates', id);

/** @param {Partial<EquipmentTemplate>} payload @returns {Promise<EquipmentTemplate>} */
export const createEquipmentTemplate = (payload) => insertOne('equipment_templates', payload);

/** @param {string} id @param {Partial<EquipmentTemplate>} patch @returns {Promise<EquipmentTemplate>} */
export const updateEquipmentTemplate = (id, patch) => updateById('equipment_templates', id, patch);

/* -------------------------------------------------------------------------- */
/* 10. equipment_template_fields                                               */
/* -------------------------------------------------------------------------- */

/** @param {string} templateId @returns {Promise<EquipmentTemplateField[]>} */
export const getEquipmentTemplateFields = (templateId) =>
  selectFrom('equipment_template_fields', { match: { template_id: templateId }, orderBy: 'sort_order' });

/**
 * @typedef {Object} EquipmentTemplateFieldOption
 * @property {string} id                 uuid PK
 * @property {string} template_field_id  uuid -> equipment_template_fields.id
 * @property {string} value_code
 * @property {string} display_label
 * @property {number|null} sort_order
 */

/**
 * Dropdown options for a single equipment-template field (select/enum fields).
 * Without this, equipment-template dropdowns render empty.
 * @param {string} templateFieldId  equipment_template_fields.id (uuid)
 * @returns {Promise<EquipmentTemplateFieldOption[]>}
 */
export const getEquipmentTemplateFieldOptions = (templateFieldId) =>
  selectFrom('equipment_template_field_options', {
    match: { template_field_id: templateFieldId },
    orderBy: 'sort_order',
  });

/** @param {Partial<EquipmentTemplateField>} payload @returns {Promise<EquipmentTemplateField>} */
export const createEquipmentTemplateField = (payload) => insertOne('equipment_template_fields', payload);

/** @param {string} id @param {Partial<EquipmentTemplateField>} patch @returns {Promise<EquipmentTemplateField>} */
export const updateEquipmentTemplateField = (id, patch) => updateById('equipment_template_fields', id, patch);

/* -------------------------------------------------------------------------- */
/* 11. checkin_records                                                         */
/* -------------------------------------------------------------------------- */

/** @param {string} unitCardId @returns {Promise<CheckinRecord[]>} */
export const getCheckinRecordsByUnit = (unitCardId) =>
  selectFrom('checkin_records', { match: { unit_card_id: unitCardId }, orderBy: 'created_at', ascending: false });

/** @param {number} id @returns {Promise<CheckinRecord|null>} */
export const getCheckinRecord = (id) => getById('checkin_records', id);

/** @param {Partial<CheckinRecord>} payload @returns {Promise<CheckinRecord>} */
export const createCheckinRecord = (payload) => insertOne('checkin_records', payload);

/** @param {number} id @param {Partial<CheckinRecord>} patch @returns {Promise<CheckinRecord>} */
export const updateCheckinRecord = (id, patch) => updateById('checkin_records', id, patch);

/* -------------------------------------------------------------------------- */
/* 12. receiving_records                                                       */
/* -------------------------------------------------------------------------- */

/** @param {string} unitCardId @returns {Promise<ReceivingRecord[]>} */
export const getReceivingRecordsByUnit = (unitCardId) =>
  selectFrom('receiving_records', { match: { unit_card_id: unitCardId }, orderBy: 'created_at', ascending: false });

/** @param {number} id @returns {Promise<ReceivingRecord|null>} */
export const getReceivingRecord = (id) => getById('receiving_records', id);

/** @param {Partial<ReceivingRecord>} payload @returns {Promise<ReceivingRecord>} */
export const createReceivingRecord = (payload) => insertOne('receiving_records', payload);

/** @param {number} id @param {Partial<ReceivingRecord>} patch @returns {Promise<ReceivingRecord>} */
export const updateReceivingRecord = (id, patch) => updateById('receiving_records', id, patch);

/* -------------------------------------------------------------------------- */
/* 13. inspection_checkpoints (inspection library — read-only here)            */
/* -------------------------------------------------------------------------- */

/** @param {ListOptions} [opts] @returns {Promise<InspectionCheckpoint[]>} */
export const listInspectionCheckpoints = (opts) =>
  selectFrom('inspection_checkpoints', { orderBy: 'display_order', ...opts });

/** @param {string} moduleKey @returns {Promise<InspectionCheckpoint[]>} */
export const getInspectionCheckpointsByModule = (moduleKey) =>
  selectFrom('inspection_checkpoints', { match: { module_key: moduleKey }, orderBy: 'display_order' });

/* -------------------------------------------------------------------------- */
/* 14. Reference & log reads (read-only here)                                  */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {Object} InspectionModule
 * @property {number} id                  bigint PK
 * @property {string} module_key
 * @property {string} module_name
 * @property {string|null} module_category
 * @property {number|null} display_order
 * @property {string|null} description
 * @property {boolean|null} is_active
 */

/** Inspection module catalog (read-only library). @returns {Promise<InspectionModule[]>} */
export const listInspectionModules = () =>
  selectFrom('inspection_modules', { orderBy: 'display_order' });

/**
 * @typedef {Object} TypeInspectionMap
 * @property {number} id                  bigint PK
 * @property {string} equipment_type      text — maps a type to a module_key
 * @property {string} module_key
 * @property {number|null} display_order
 * @property {boolean|null} is_conditional
 * @property {string|null} condition_note
 */

/**
 * Inspection modules mapped to a given equipment type.
 * NOTE: type_inspection_map keys by the `equipment_type` TEXT value (not a numeric id).
 * @param {string} equipmentType  the equipment_type text value
 * @returns {Promise<TypeInspectionMap[]>}
 */
export const getInspectionsByType = (equipmentType) =>
  selectFrom('type_inspection_map', {
    match: { equipment_type: equipmentType },
    orderBy: 'display_order',
  });

/** Full type→inspection map. @returns {Promise<TypeInspectionMap[]>} */
export const listTypeInspectionMap = () =>
  selectFrom('type_inspection_map', { orderBy: 'display_order' });

/**
 * @typedef {Object} ExecutionLogEntry
 * @property {number} id                  bigint PK
 * @property {string} unit_card_id        text key to the unit
 * @property {number|null} workplan_id
 * @property {number|null} line_item_id
 * @property {number|null} step_number
 * @property {string|null} step_name
 * @property {string|null} activity
 * @property {string|null} technician
 * @property {string|null} started_at
 * @property {string|null} completed_at
 * @property {number|null} labor_hours
 * @property {boolean|null} is_change_order
 * @property {string} created_at
 */

/**
 * Execution-log entries for a unit (work performed), oldest first.
 * @param {string} unitCardId  the TEXT unit_card_id
 * @returns {Promise<ExecutionLogEntry[]>}
 */
export const getExecutionLogByUnit = (unitCardId) =>
  selectFrom('execution_log', { match: { unit_card_id: unitCardId }, orderBy: 'created_at' });

/**
 * @typedef {Object} UnitAttributeValue
 * @property {string} id                  uuid PK
 * @property {string} inventory_unit_id   uuid -> inventory_units.id
 * @property {string} template_field_id   uuid -> equipment_template_fields.id
 * @property {string|null} value_text
 * @property {number|null} value_integer
 * @property {number|null} value_decimal
 * @property {boolean|null} value_boolean
 * @property {string|null} value_date
 * @property {string|null} value_option_id  uuid -> equipment_template_field_options.id
 */

/**
 * Normalized template attribute values for a unit.
 * IMPORTANT: this table keys by `inventory_unit_id` (the inventory_units.id UUID),
 * NOT the text unit_card_id used by the recon-flow tables. Pass the UUID here.
 * @param {string} inventoryUnitId  inventory_units.id (uuid)
 * @returns {Promise<UnitAttributeValue[]>}
 */
export const getUnitAttributeValuesByUnit = (inventoryUnitId) =>
  selectFrom('unit_attribute_values', { match: { inventory_unit_id: inventoryUnitId } });
