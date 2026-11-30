// Wikimedia Commons helper for sourcing licensed photographs.
//
//   node scripts/commons.mjs search "<words>" [limit]            full-text search in the File namespace
//   node scripts/commons.mjs near <lat> <lon> [radius-m] [limit]  files geotagged near a point
//   node scripts/commons.mjs info "<File:Title.jpg>"               licence, author, date, size of one file
//   node scripts/commons.mjs thumb "<File:Title.jpg>" <out.jpg> [width]   download a resized copy
//
// Each result is one JSON line: title, size, licence, author, date, description, page URL.

import fs from "node:fs";
import path from "node:path";

const UA = "image-sourcing-script/1.0";
const API = "https://commons.wikimedia.org/w/api.php";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (s = "") => String(s).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

async function call(params) {
  const url = new URL(API);
  url.search = new URLSearchParams({ format: "json", formatversion: "2", ...params });
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      const text = await res.text();
      return JSON.parse(text);
    } catch {
      await sleep(4000 * attempt); // rate limited or a transient error: back off and retry
    }
  }
  throw new Error("Commons API did not answer after 4 tries");
}

const II = { prop: "imageinfo", iiprop: "url|size|mime|extmetadata" };

function row(page) {
  const info = page.imageinfo?.[0];
  if (!info) return null;
  const m = info.extmetadata || {};
  const v = (k) => strip(m[k]?.value);
  return {
    title: page.title,
    size: `${info.width}x${info.height}`,
    mime: info.mime,
    licence: v("LicenseShortName"),
    licenceUrl: v("LicenseUrl"),
    author: v("Artist").slice(0, 80),
    date: v("DateTimeOriginal") || v("DateTime"),
    description: v("ImageDescription").slice(0, 200),
    coords: m.GPSLatitude ? `${v("GPSLatitude")},${v("GPSLongitude")}` : "",
    restrictions: v("Restrictions"),
    page: info.descriptionurl,
  };
}

function print(json) {
  const pages = json.query?.pages || [];
  const rows = pages.map(row).filter(Boolean).filter((r) => /jpeg|png|tiff/.test(r.mime));
  if (!rows.length) console.log("no results");
  for (const r of rows) console.log(JSON.stringify(r));
}

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "search") {
  print(await call({ action: "query", generator: "search", gsrnamespace: "6", gsrsearch: a[0], gsrlimit: String(a[1] || 15), ...II }));
} else if (cmd === "near") {
  print(
    await call({
      action: "query",
      generator: "geosearch",
      ggscoord: `${a[0]}|${a[1]}`,
      ggsradius: String(a[2] || 200),
      ggsnamespace: "6",
      ggslimit: String(a[3] || 20),
      ...II,
    }),
  );
} else if (cmd === "info") {
  const json = await call({ action: "query", titles: a[0], ...II, prop: "imageinfo|categories|coordinates", cllimit: "30", clshow: "!hidden" });
  print(json);
  const page = json.query?.pages?.[0] || {};
  console.log("categories: " + ((page.categories || []).map((c) => c.title.replace("Category:", "")).join("; ") || "none"));
  console.log("geotag: " + (page.coordinates?.[0] ? `${page.coordinates[0].lat},${page.coordinates[0].lon}` : "none"));
} else if (cmd === "thumb") {
  const [title, out, width = "640"] = a;
  const json = await call({ action: "query", titles: title, ...II, iiurlwidth: String(width) });
  const info = json.query?.pages?.[0]?.imageinfo?.[0];
  if (!info) throw new Error("file not found: " + title);
  const src = info.thumburl || info.url;
  let buf;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(src, { headers: { "User-Agent": UA } });
    if (res.ok) {
      buf = Buffer.from(await res.arrayBuffer());
      break;
    }
    await sleep(4000 * attempt);
  }
  if (!buf) throw new Error("download failed: " + src);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, buf);
  console.log(`saved ${out} (${Math.round(buf.length / 1024)} KB, requested width ${width}, original ${info.width}x${info.height})`);
} else {
  console.error("usage: node scripts/commons.mjs search|near|info|thumb ...  (see the top of this file)");
  process.exit(2);
}
