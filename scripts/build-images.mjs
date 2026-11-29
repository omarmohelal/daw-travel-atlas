// Art-directed crops for every edition photograph.
// Reads photo-src/<city>-<time>.jpg and writes responsive AVIF/WebP/JPEG files to public/photos/,
// plus src/content/photo-manifest.json (average colour for the loading surface).
// Each photo gets two separate crops: `wide` (3:2, desktop and tablet) and `tall` (8:9, phones).
// cx / cy are the crop centre and `size` the fraction of the source kept on the limiting side.
import fs from 'node:fs';
import sharp from 'sharp';

const WIDE = 3 / 2;
const TALL = 8 / 9;

const CROPS = {
  'istanbul-dawn': { wide: { cx: 0.665, cy: 0.5, size: 1 }, tall: { cx: 0.675, cy: 0.5, size: 1 } },
  'istanbul-afternoon': { wide: { cx: 0.5, cy: 0.5, size: 1 }, tall: { cx: 0.4, cy: 0.5, size: 1 } },
  'istanbul-dusk': { wide: { cx: 0.5, cy: 0.5, size: 1 }, tall: { cx: 0.42, cy: 0.5, size: 1 } },
  'cairo-dawn': { wide: { cx: 0.56, cy: 0.5, size: 0.8 }, tall: { cx: 0.64, cy: 0.5, size: 0.72 } },
  'cairo-afternoon': { wide: { cx: 0.5, cy: 0.44, size: 1 }, tall: { cx: 0.4, cy: 0.5, size: 1 } },
  'cairo-dusk': { wide: { cx: 0.63, cy: 0.6, size: 0.74 }, tall: { cx: 0.735, cy: 0.6, size: 0.7 } },
  'siwa-dawn': { wide: { cx: 0.5, cy: 0.5, size: 1 }, tall: { cx: 0.45, cy: 0.5, size: 1 } },
  'siwa-afternoon': { wide: { cx: 0.5, cy: 0.5, size: 1 }, tall: { cx: 0.5, cy: 0.5, size: 1 } },
  'siwa-dusk': { wide: { cx: 0.5, cy: 0.5, size: 1 }, tall: { cx: 0.66, cy: 0.5, size: 1 } },
};

const WIDE_WIDTHS = [640, 1024, 1536, 1920];
// 828 rather than 780: a width that lands exactly on 390 x 2 makes browsers disagree with their own preload.
const TALL_WIDTHS = [480, 828, 1080];

function region(meta, aspect, { cx, cy, size }) {
  // Largest box of the given aspect that fits, scaled by `size`, clamped inside the image.
  let w = meta.width;
  let h = w / aspect;
  if (h > meta.height) { h = meta.height; w = h * aspect; }
  w = Math.round(w * size); h = Math.round(h * size);
  const left = Math.round(Math.min(Math.max(cx * meta.width - w / 2, 0), meta.width - w));
  const top = Math.round(Math.min(Math.max(cy * meta.height - h / 2, 0), meta.height - h));
  return { left, top, width: w, height: h };
}

fs.mkdirSync('public/photos', { recursive: true });
const manifest = {};

for (const [key, crops] of Object.entries(CROPS)) {
  const src = `photo-src/${key}.jpg`;
  const meta = await sharp(src).metadata();
  const entry = {};
  for (const [kind, aspect, widths] of [['wide', WIDE, WIDE_WIDTHS], ['tall', TALL, TALL_WIDTHS]]) {
    const box = region(meta, aspect, crops[kind]);
    const usable = widths.filter((w) => w <= box.width * 1.15);
    for (const w of usable) {
      const base = sharp(src).extract(box).resize({ width: w, height: Math.round(w / aspect), fit: 'cover' });
      await base.clone().avif({ quality: 52, effort: 5 }).toFile(`public/photos/${key}-${kind}-${w}.avif`);
      await base.clone().webp({ quality: 74 }).toFile(`public/photos/${key}-${kind}-${w}.webp`);
    }
    const fallbackW = kind === 'wide' ? 1024 : 828;
    await sharp(src).extract(box).resize({ width: fallbackW, height: Math.round(fallbackW / aspect) })
      .jpeg({ quality: 76, mozjpeg: true }).toFile(`public/photos/${key}-${kind}.jpg`);
    const { dominant } = await sharp(src).extract(box).resize(64).stats();
    const { data } = await sharp(src).extract(box).resize(1, 1).raw().toBuffer({ resolveWithObject: true });
    entry[kind] = {
      widths: usable,
      color: '#' + [data[0], data[1], data[2]].map((v) => v.toString(16).padStart(2, '0')).join(''),
      dominant: `rgb(${dominant.r} ${dominant.g} ${dominant.b})`,
    };
  }
  // Sharing preview (1200x630) cut from the wide crop.
  const og = region(meta, 1200 / 630, crops.wide);
  await sharp(src).extract(og).resize(1200, 630).jpeg({ quality: 80, mozjpeg: true }).toFile(`public/photos/${key}-og.jpg`);
  manifest[key] = entry;
  console.log('built', key);
}

fs.mkdirSync('src/content', { recursive: true });
fs.writeFileSync('src/content/photo-manifest.json', JSON.stringify(manifest, null, 2));
