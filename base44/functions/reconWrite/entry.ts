/**
 * reconWrite — service-role write path for the recon domain tables in Supabase `UCO`.
 *
 * WHY THIS EXISTS:
 *   The recon tables are locked READ-ONLY for the public anon key. The browser client
 *   (src/api/recon.js) reads directly with the anon key, but it CANNOT write. Every recon
 *   insert/update/delete is routed here, where the Supabase SERVICE-ROLE key (server-only,
 *   never shipped to the browser) performs the mutation.
 *
 * Pattern mirrors getInspectionData / supabaseInventory: createClientFromRequest for auth,
 * service-role REST calls to Supabase. Any authenticated Base44 user may write (shop-floor
 * technicians create evaluations / work-order lines / execution log entries).
 *
 * SCOPE GUARDRAIL: only the in-scope *writable* recon tables below are accepted. inventory_units
 * keeps its own dedicated path (the supabaseInventory function). Reference / library tables
 * (inspection_checkpoints, inspection_modules, type_inspection_map, equipment_template_field_options)
 * are READ-ONLY and intentionally absent from the allowlist — writes to them are rejected.
 * No dd_*, dms_*, deal_*, customers, lenders, finance_*, a08_*, etc. — they are not reachable here.
 *
 * Request body:
 *   { op: "insert", table, payload }            payload = row object OR array of rows
 *   { op: "update", table, id, patch }          patch  = partial row (system cols stripped)
 *   { op: "delete", table, id }
 *
 * Response:
 *   insert / update → { rows: [...] }            (the affected rows)
 *   delete          → { success: true }
 *   error           → { error: "<message>" }     with a non-2xx status
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const SB_URL = Deno.env.get('SUPABASE_URL');
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

// In-scope recon tables that accept writes through this endpoint.
// (inventory_units is handled by supabaseInventory; reference/library tables are read-only.)
const WRITABLE_TABLES = new Set([
  'evaluations',
  'inspection_results',
  'workplans',
  'workplan_line_items',
  'workplan_approvals',
  'final_qa',
  'unit_process_status',
  'equipment_templates',
  'equipment_template_fields',
  'checkin_records',
  'receiving_records',
  'execution_log',
  'unit_attribute_values',
]);

// System-managed columns that callers must never set; stripped from every payload.
const SYSTEM_COLS = ['id', 'created_at', 'updated_at'];

function sbHeaders(prefer: string | null = null) {
  const h: Record<string, string> = {
    Authorization: `Bearer ${SB_KEY}`,
    apikey: SB_KEY,
    'Content-Type': 'application/json',
  };
  if (prefer) h['Prefer'] = prefer;
  return h;
}

async function sbFetch(path: string, method = 'GET', body: unknown = null, prefer: string | null = null) {
  const opts: RequestInit = { method, headers: sbHeaders(prefer) };
  if (body !== null) opts.body = JSON.stringify(body);
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, opts);
  if (res.status === 204) return null;
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

function stripSystemCols(row: Record<string, unknown>) {
  const clean = { ...row };
  for (const c of SYSTEM_COLS) delete clean[c];
  return clean;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { op, table } = body || {};

    if (!op || !table) {
      return Response.json({ error: 'Missing op or table' }, { status: 400 });
    }
    if (!WRITABLE_TABLES.has(table)) {
      return Response.json(
        { error: `Table '${table}' is not writable through reconWrite` },
        { status: 403 },
      );
    }

    const enc = (v: string) => encodeURIComponent(v);

    // ── INSERT (single object or array) ──────────────────────────────────────
    if (op === 'insert') {
      const { payload } = body;
      if (!payload) return Response.json({ error: 'Missing payload' }, { status: 400 });
      const rowsIn = Array.isArray(payload) ? payload : [payload];
      const clean = rowsIn.map(stripSystemCols);
      const rows = await sbFetch(table, 'POST', clean, 'return=representation');
      return Response.json({ rows: rows || [] });
    }

    // ── UPDATE (by primary key id) ───────────────────────────────────────────
    if (op === 'update') {
      const { id, patch } = body;
      if (id === undefined || id === null) return Response.json({ error: 'Missing id' }, { status: 400 });
      if (!patch || typeof patch !== 'object') return Response.json({ error: 'Missing patch' }, { status: 400 });
      const clean = stripSystemCols(patch);
      const rows = await sbFetch(
        `${table}?id=eq.${enc(String(id))}`,
        'PATCH',
        clean,
        'return=representation',
      );
      return Response.json({ rows: rows || [] });
    }

    // ── DELETE (by primary key id) ───────────────────────────────────────────
    if (op === 'delete') {
      const { id } = body;
      if (id === undefined || id === null) return Response.json({ error: 'Missing id' }, { status: 400 });
      await sbFetch(`${table}?id=eq.${enc(String(id))}`, 'DELETE', null, 'return=minimal');
      return Response.json({ success: true });
    }

    return Response.json({ error: `Unknown op '${op}'` }, { status: 400 });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});
