import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const pageSize = 50;
    const skip = body.skip || 0;
    const now = new Date().toISOString();
    let processed = 0;
    let skipped = 0;

    const units = await base44.asServiceRole.entities.UnitCard.list('created_date', pageSize, skip);

    for (const unit of units) {
      if (unit.qr_code_id) { skipped++; continue; }
      const stockNum = unit.stock_number?.trim();
      if (!stockNum) { skipped++; continue; }
      await base44.asServiceRole.entities.UnitCard.update(unit.id, {
        qr_code_id: `TR-${stockNum}`,
        qr_generated_date: now,
      });
      processed++;
      await new Promise(r => setTimeout(r, 150));
    }

    const done = units.length < pageSize;
    return Response.json({ success: true, assigned: processed, skipped, done, nextSkip: skip + pageSize });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});