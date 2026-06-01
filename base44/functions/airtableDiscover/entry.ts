const TOKEN = Deno.env.get('AIRTABLE_TOKEN');

Deno.serve(async (req) => {
  try {
    if (!TOKEN) return Response.json({ error: 'AIRTABLE_TOKEN not set' }, { status: 500 });
    
    const res = await fetch('https://api.airtable.com/v0/meta/bases', {
      headers: { 
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Token prefix:', TOKEN.substring(0, 10) + '...');
    console.log('Response:', text.substring(0, 500));
    try {
      return Response.json(JSON.parse(text));
    } catch {
      return new Response(text, { status: res.status });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});