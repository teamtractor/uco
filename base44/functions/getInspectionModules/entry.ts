import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");

const HEADERS = {
  "apikey": SUPABASE_ANON_KEY,
  "Authorization": "Bearer " + SUPABASE_ANON_KEY,
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { equipment_type } = await req.json();

    if (!equipment_type) {
      return Response.json({ error: "equipment_type is required" }, { status: 400 });
    }

    // Try to fetch inspection modules from Supabase
    const qs = new URLSearchParams();
    if (equipment_type !== "all") {
      qs.set("equipment_type", `eq.${equipment_type}`);
    }
    qs.set("is_active", "eq.true");
    qs.set("order", "display_order");

    const res = await fetch(`${SUPABASE_URL}/rest/v1/inspection_modules?${qs.toString()}`, {
      headers: HEADERS,
    });

    if (!res.ok) {
      // Table might not exist yet — return empty with a note
      return Response.json({ modules: [], note: "No inspection_modules table found or query failed." });
    }

    const data = await res.json();
    return Response.json({ modules: data });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});