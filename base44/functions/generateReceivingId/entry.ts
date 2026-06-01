import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Get all receiving records for the current year to find the max sequence
    const year = new Date().getFullYear();
    const prefix = `RCV-${year}-`;

    const allRecords = await base44.asServiceRole.entities.ReceivingRecord.list();
    
    let maxSeq = 0;
    for (const r of allRecords) {
      if (r.receiving_id && r.receiving_id.startsWith(prefix)) {
        const seq = parseInt(r.receiving_id.replace(prefix, ""), 10);
        if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
      }
    }

    const next = maxSeq + 1;
    const receiving_id = `${prefix}${String(next).padStart(5, "0")}`;

    return Response.json({ receiving_id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});