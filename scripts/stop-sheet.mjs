// Contact sheet of the route stop photographs, each cropped 4:3 around its focal point, for a visual check.
//
//   node scripts/stop-sheet.mjs <out.jpg> [filter]
//
// Reads photo-src/stops/_verified.json (key, focal) and photo-src/stops/<key>.jpg.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const out = process.argv[2] ?? "photo-src/stops/_sheet.jpg";
const filter = process.argv[3] ?? "";
const dir = "photo-src/stops";
const rows = JSON.parse(fs.readFileSync(path.join(dir, "_verified.json"), "utf8")).filter((r) => r.key.includes(filter));

const W = 300;
const H = 225;
const LABEL = 22;
const cols = Math.min(5, rows.length);
const lines = Math.ceil(rows.length / cols);

const pct = (v, fallback) => {
  const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n / 100 : fallback;
};

const tiles = [];
for (const [i, row] of rows.entries()) {
  const file = path.join(dir, `${row.key}.jpg`);
  if (!fs.existsSync(file)) {
    console.log("missing", row.key);
    continue;
  }
  const [fx, fy] = String(row.focal).replace(/"/g, "").split(/\s+/);
  const meta = await sharp(file).metadata();
  const ratio = W / H;
  let cw = meta.width;
  let ch = Math.round(cw / ratio);
  if (ch > meta.height) {
    ch = meta.height;
    cw = Math.round(ch * ratio);
  }
  const left = Math.max(0, Math.min(meta.width - cw, Math.round(pct(fx, 0.5) * meta.width - cw / 2)));
  const top = Math.max(0, Math.min(meta.height - ch, Math.round(pct(fy, 0.5) * meta.height - ch / 2)));
  const img = await sharp(file).extract({ left, top, width: cw, height: ch }).resize(W, H).jpeg({ quality: 78 }).toBuffer();
  const label = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${LABEL}"><rect width="100%" height="100%" fill="#111"/><text x="6" y="15" font-family="Arial" font-size="12" fill="#fff">${row.key.replace("__", " / ")}</text></svg>`,
  );
  const x = (i % cols) * W;
  const y = Math.floor(i / cols) * (H + LABEL);
  tiles.push({ input: img, left: x, top: y }, { input: label, left: x, top: y + H });
}

await sharp({ create: { width: cols * W, height: lines * (H + LABEL), channels: 3, background: "#222" } })
  .composite(tiles)
  .jpeg({ quality: 72 })
  .toFile(out);
console.log("saved", out, `${cols * W}x${lines * (H + LABEL)}`, Math.round(fs.statSync(out).size / 1024), "KB");
