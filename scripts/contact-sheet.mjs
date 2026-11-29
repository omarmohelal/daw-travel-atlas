// Builds docs/contact-sheet.jpg from photo-src/ so the nine heroes (and alternates) can be judged together.
import fs from 'node:fs';
import sharp from 'sharp';
const keys = ['istanbul-dawn','istanbul-afternoon','istanbul-dusk','cairo-dawn','cairo-afternoon','cairo-dusk','siwa-dawn','siwa-afternoon','siwa-dusk','alt-istanbul-dusk','alt-cairo-dawn','alt-cairo-dusk'].filter(k => fs.existsSync(`photo-src/${k}.jpg`));
const W = 600, H = 400, cols = 3;
const tiles = [];
for (const [i, k] of keys.entries()) {
  const label = Buffer.from(`<svg width="${W}" height="${H}"><rect width="${W}" height="30" fill="rgba(0,0,0,.6)"/><text x="10" y="21" font-size="18" fill="white" font-family="Arial">${k}</text></svg>`);
  const input = await sharp(`photo-src/${k}.jpg`).resize(W, H, { fit: 'contain', background: '#1a1a1a' }).composite([{ input: label }]).toBuffer();
  tiles.push({ input, left: (i % cols) * W, top: Math.floor(i / cols) * H });
}
fs.mkdirSync('docs', { recursive: true });
await sharp({ create: { width: W * cols, height: H * Math.ceil(keys.length / cols), channels: 3, background: '#111' } }).composite(tiles).jpeg({ quality: 62 }).toFile('docs/contact-sheet.jpg');
