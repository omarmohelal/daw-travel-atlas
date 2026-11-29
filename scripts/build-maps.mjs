// Builds one small offline map per edition from OpenStreetMap raster tiles.
// Output: public/maps/<edition>.webp and src/content/map-manifest.json with each stop's
// position (percent of the frame, Web Mercator) and the ground scale for the scale bar.
// Map data (c) OpenStreetMap contributors, ODbL. Tiles are cached in .tile-cache/.
import fs from 'node:fs';
import sharp from 'sharp';

const places = JSON.parse(fs.readFileSync('src/content/places.json', 'utf8'));
const routes = JSON.parse(fs.readFileSync('src/content/routes.json', 'utf8'));
const W = 960, H = 720, TILE = 256, PAD = 0.24; // frame size in px, padding as a share of the frame
const UA = 'daw-atlas-build/0.1 (local portfolio project; one-off static map build)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const worldX = (lon, z) => ((lon + 180) / 360) * TILE * 2 ** z;
const worldY = (lat, z) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * TILE * 2 ** z;
};

async function tile(z, x, y) {
  const file = `.tile-cache/${z}-${x}-${y}.png`;
  if (fs.existsSync(file)) return fs.readFileSync(file);
  await sleep(350);
  const res = await fetch(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`tile ${z}/${x}/${y}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(file, buf);
  return buf;
}

fs.mkdirSync('.tile-cache', { recursive: true });
fs.mkdirSync('public/maps', { recursive: true });
const manifest = {};

for (const [edition, ids] of Object.entries(routes)) {
  const pts = ids.map((id) => ({ id, ...places[id] }));
  // Highest zoom (max 17) at which every stop fits inside the padded frame.
  let z = 17;
  for (; z > 10; z--) {
    const xs = pts.map((p) => worldX(p.lon, z)), ys = pts.map((p) => worldY(p.lat, z));
    if (Math.max(...xs) - Math.min(...xs) <= W * (1 - 2 * PAD) && Math.max(...ys) - Math.min(...ys) <= H * (1 - 2 * PAD)) break;
  }
  const xs = pts.map((p) => worldX(p.lon, z)), ys = pts.map((p) => worldY(p.lat, z));
  const left = Math.round((Math.min(...xs) + Math.max(...xs)) / 2 - W / 2);
  const top = Math.round((Math.min(...ys) + Math.max(...ys)) / 2 - H / 2);
  const tiles = [];
  for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + W - 1) / TILE); tx++) {
    for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + H - 1) / TILE); ty++) {
      tiles.push({ input: await tile(z, tx, ty), left: tx * TILE - Math.floor(left / TILE) * TILE, top: ty * TILE - Math.floor(top / TILE) * TILE });
    }
  }
  const cols = Math.floor((left + W - 1) / TILE) - Math.floor(left / TILE) + 1;
  const rows = Math.floor((top + H - 1) / TILE) - Math.floor(top / TILE) + 1;
  const canvas = await sharp({ create: { width: cols * TILE, height: rows * TILE, channels: 3, background: '#eee' } })
    .composite(tiles).png().toBuffer();
  await sharp(canvas)
    .extract({ left: left - Math.floor(left / TILE) * TILE, top: top - Math.floor(top / TILE) * TILE, width: W, height: H })
    .grayscale().webp({ quality: 70 }).toFile(`public/maps/${edition}.webp`);
  const midLat = pts.reduce((s, p) => s + p.lat, 0) / pts.length;
  const metersPerPx = (156543.03392 * Math.cos((midLat * Math.PI) / 180)) / 2 ** z;
  manifest[edition] = {
    zoom: z,
    metersPerPx: +metersPerPx.toFixed(4),
    stops: Object.fromEntries(pts.map((p, i) => [p.id, { x: +(((xs[i] - left) / W) * 100).toFixed(2), y: +(((ys[i] - top) / H) * 100).toFixed(2) }])),
  };
  console.log(edition, 'z' + z, tiles.length, 'tiles');
}
fs.writeFileSync('src/content/map-manifest.json', JSON.stringify(manifest, null, 2));
