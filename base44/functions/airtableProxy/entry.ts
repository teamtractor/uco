import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const AIRTABLE_API = 'https://api.airtable.com/v0';
const TOKEN = Deno.env.get('AIRTABLE_TOKEN');

function headers() {
  return {
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
  };
}

async function airtableFetch(path, options = {}) {
  const res = await fetch(`${AIRTABLE_API}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || JSON.stringify(data));
  return data;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { action, baseId, tableId, recordId, fields, filterByFormula, sort, pageSize, offset, searchField, searchValue } = body;

    let result;

    if (action === 'listBases') {
      result = await airtableFetch('/meta/bases');
    }

    else if (action === 'listTables') {
      result = await airtableFetch(`/meta/bases/${baseId}/tables`);
    }

    else if (action === 'listRecords') {
      let url = `/${baseId}/${tableId}?pageSize=${pageSize || 100}`;
      if (filterByFormula) url += `&filterByFormula=${encodeURIComponent(filterByFormula)}`;
      if (sort) url += `&sort%5B0%5D%5Bfield%5D=${encodeURIComponent(sort.field)}&sort%5B0%5D%5Bdirection%5D=${sort.direction || 'asc'}`;
      if (offset) url += `&offset=${offset}`;
      result = await airtableFetch(url);
    }

    else if (action === 'getAllRecords') {
      // Paginate through all records
      let allRecords = [];
      let currentOffset = null;
      do {
        let url = `/${baseId}/${tableId}?pageSize=100`;
        if (filterByFormula) url += `&filterByFormula=${encodeURIComponent(filterByFormula)}`;
        if (sort) url += `&sort%5B0%5D%5Bfield%5D=${encodeURIComponent(sort.field)}&sort%5B0%5D%5Bdirection%5D=${sort.direction || 'asc'}`;
        if (currentOffset) url += `&offset=${currentOffset}`;
        const page = await airtableFetch(url);
        allRecords = allRecords.concat(page.records || []);
        currentOffset = page.offset || null;
      } while (currentOffset);
      result = { records: allRecords };
    }

    else if (action === 'getRecord') {
      result = await airtableFetch(`/${baseId}/${tableId}/${recordId}`);
    }

    else if (action === 'createRecord') {
      result = await airtableFetch(`/${baseId}/${tableId}`, {
        method: 'POST',
        body: JSON.stringify({ fields }),
      });
    }

    else if (action === 'updateRecord') {
      result = await airtableFetch(`/${baseId}/${tableId}/${recordId}`, {
        method: 'PATCH',
        body: JSON.stringify({ fields }),
      });
    }

    else if (action === 'searchRecords') {
      const formula = `{${searchField}}="${searchValue}"`;
      result = await airtableFetch(`/${baseId}/${tableId}?filterByFormula=${encodeURIComponent(formula)}&pageSize=10`);
    }

    else {
      return Response.json({ error: 'Unknown action' }, { status: 400 });
    }

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});