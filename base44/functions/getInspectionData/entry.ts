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

    const [modulesRes, checkpointsRes, typeMapsRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/inspection_modules?select=*`, { headers: HEADERS }),
      fetch(`${SUPABASE_URL}/rest/v1/inspection_checkpoints?select=*`, { headers: HEADERS }),
      fetch(`${SUPABASE_URL}/rest/v1/type_inspection_map?select=*`, { headers: HEADERS }),
    ]);

    const [modules, checkpoints, typeMaps] = await Promise.all([
      modulesRes.json(),
      checkpointsRes.json(),
      typeMapsRes.json(),
    ]);

    return Response.json({ modules, checkpoints, typeMaps });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});