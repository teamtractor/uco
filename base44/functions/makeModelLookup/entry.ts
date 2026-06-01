import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const HEADERS = {
  "apikey": SUPABASE_SERVICE_KEY,
  "Authorization": "Bearer " + SUPABASE_SERVICE_KEY,
  "Prefer": "count=none",
};

// Supabase caps at 1000 rows/request — paginate to get all rows
async function fetchAllRows(selectCols, filterParams) {
  const pageSize = 1000;
  let offset = 0;
  let allRows = [];
  while (true) {
    const qs = new URLSearchParams();
    qs.set("select", selectCols);
    qs.set("is_active", "eq.true");
    qs.set("limit", String(pageSize));
    qs.set("offset", String(offset));
    for (const [k, v] of Object.entries(filterParams || {})) qs.set(k, v);
    const url = `${SUPABASE_URL}/rest/v1/make_model_lookup?${qs.toString()}`;
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) break;
    const page = await res.json();
    if (!Array.isArray(page) || page.length === 0) break;
    allRows = allRows.concat(page);
    if (page.length < pageSize) break;
    offset += pageSize;
  }
  return allRows;
}

async function query(params) {
  const { action, family, equipment_type, make } = params;

  // NEW WATERFALL: Family -> Type -> Make -> Model
  if (action === "families") {
    const data = await fetchAllRows("equipment_family", {});
    const families = [...new Set(data.map(r => r.equipment_family).filter(Boolean))].sort();
    return Response.json({ families });

  } else if (action === "types") {
    const filter = family ? { "equipment_family": `eq.${family}` } : {};
    const data = await fetchAllRows("equipment_type", filter);
    const types = [...new Set(data.map(r => r.equipment_type).filter(Boolean))].sort();
    return Response.json({ types });

  } else if (action === "makes") {
    const filter = {};
    if (family) filter["equipment_family"] = `eq.${family}`;
    if (equipment_type) filter["equipment_type"] = `eq.${equipment_type}`;
    filter["make"] = "neq.__SEED__";
    const data = await fetchAllRows("make", filter);
    const makes = [...new Set(data.map(r => r.make).filter(Boolean))].sort();
    return Response.json({ makes });

  } else if (action === "models") {
    const filter = {};
    if (family) filter["equipment_family"] = `eq.${family}`;
    if (equipment_type) filter["equipment_type"] = `eq.${equipment_type}`;
    if (make) filter["make"] = `eq.${make}`;
    const data = await fetchAllRows("model,equipment_family,equipment_type,make", filter);
    return Response.json(data || []);

  } else if (action === "template_coverage") {
    const data = await fetchAllRows("equipment_family,equipment_type,make,model", {});
    return Response.json({ rows: data || [] });

  } else {
    return Response.json({ error: "Unknown action" }, { status: 400 });
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    return await query(body);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});