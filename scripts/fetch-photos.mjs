// Downloads the source photographs from Wikimedia Commons into photo-src/
// and records creator, licence and source URL in photo-src/credits.json.
// Run once: node scripts/fetch-photos.mjs   (then: node scripts/build-images.mjs)
import fs from 'node:fs';

const FILES = {
  'istanbul-dawn': 'Topkapi Palace Seen From Harem.JPG',
  'istanbul-afternoon': 'Istanbul - Balat (55106105820).jpg',
  'istanbul-dusk': "Ekrem's.jpg",
  'cairo-dawn': 'Islamic cairo at dawn.jpg',
  'cairo-afternoon': 'Ibn Tulun Mosque, Cairo26.jpg',
  'cairo-dusk': 'Al-Azhar Sunset.jpg',
  'siwa-dawn': 'Shali Fortress001.jpg',
  'siwa-afternoon': "Cleopatra's Pool - Spring of Juba.jpg",
  'siwa-dusk': 'Fatnis island, Siwa Oasis, Egypt 1.jpg',
  // alternates kept for comparison on the contact sheet
  'alt-istanbul-dusk': 'Günbatımı ve Kız Kulesi.jpg',
  'alt-cairo-dawn': 'Muizz Street between Al Mousky Street and Qalawun complex 04.jpg',
  'alt-cairo-dusk': 'مصر العظيمة.jpg',
};

const UA = 'daw-atlas-build/0.1 (local portfolio project)';
const strip = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync('photo-src', { recursive: true });

const api = new URL('https://commons.wikimedia.org/w/api.php');
api.search = new URLSearchParams({
  action: 'query', format: 'json', prop: 'imageinfo',
  iiprop: 'url|size|extmetadata', iiurlwidth: '3000',
  titles: Object.values(FILES).map((t) => 'File:' + t).join('|'),
});
const json = await (await fetch(api, { headers: { 'User-Agent': UA } })).json();
const norm = Object.fromEntries((json.query.normalized || []).map((n) => [n.from, n.to]));
const pages = Object.fromEntries(Object.values(json.query.pages).map((p) => [p.title, p]));

const credits = {};
for (const [key, title] of Object.entries(FILES)) {
  const page = pages[norm['File:' + title] || 'File:' + title];
  const info = page?.imageinfo?.[0];
  if (!info) { console.log('missing', title); continue; }
  const m = info.extmetadata || {};
  credits[key] = {
    title,
    creator: strip(m.Artist?.value),
    license: strip(m.LicenseShortName?.value),
    licenseUrl: m.LicenseUrl?.value || '',
    source: info.descriptionurl,
    taken: strip(m.DateTimeOriginal?.value),
    description: strip(m.ImageDescription?.value),
    original: `${info.width}x${info.height}`,
  };
  const out = `photo-src/${key}.jpg`;
  if (fs.existsSync(out)) continue;
  await sleep(3000);
  const url = info.width > 3000 ? info.thumburl : info.url;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) { console.log('error', res.status, title); continue; }
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log('saved', out);
}
fs.writeFileSync('photo-src/credits.json', JSON.stringify(credits, null, 2));
