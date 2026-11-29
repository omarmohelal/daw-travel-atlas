// Looks up stop coordinates on OpenStreetMap (Nominatim) so the schematic maps are plotted from a real source.
// usage: node scripts/geocode.mjs  -> prints name, lat, lon, OSM display name
const Q = process.argv.slice(2);
for (const q of Q) {
  await new Promise(r => setTimeout(r, 1300));
  const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=2&accept-language=en&q=' + encodeURIComponent(q);
  try {
    const j = await (await fetch(u, { headers: { 'User-Agent': 'daw-atlas-build/0.1 (local portfolio project)' } })).json();
    if (!j.length) { console.log(q, '| NONE'); continue; }
    for (const r of j) console.log(q, '|', (+r.lat).toFixed(5), (+r.lon).toFixed(5), '|', r.type, '|', r.display_name.slice(0, 90));
  } catch (e) { console.log(q, '| ERR', e.message); }
}
