import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return Response.json({ ok: false, message: "SUPABASE_URL or SUPABASE_ANON_KEY not set." });
    }

    const start = Date.now();
    const res = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });
    const latency = Date.now() - start;

    // Try fetching inspection_modules table info
    const modulesRes = await fetch(`${SUPABASE_URL}/rest/v1/inspection_modules?limit=1`, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "Prefer": "count=exact",
      },
    });

    let moduleCount = null;
    if (modulesRes.ok) {
      const countHeader = modulesRes.headers.get("content-range");
      if (countHeader) moduleCount = countHeader.split("/")[1];
    }

    // Count checkpoints across modules
    let checkpointCount = null;
    if (modulesRes.ok) {
      const cpRes = await fetch(`${SUPABASE_URL}/rest/v1/inspection_checkpoints?limit=1`, {
        headers: {
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
          "Prefer": "count=exact",
        },
      });
      if (cpRes.ok) {
        const countHeader = cpRes.headers.get("content-range");
        if (countHeader) checkpointCount = countHeader.split("/")[1];
      }
    }

    return Response.json({
      ok: res.ok,
      latency_ms: latency,
      supabase_url: SUPABASE_URL,
      module_count: moduleCount,
      checkpoint_count: checkpointCount,
      message: res.ok ? "Connection successful" : "Connection failed",
    });
  } catch (error) {
    return Response.json({ ok: false, message: error.message }, { status: 500 });
  }
});