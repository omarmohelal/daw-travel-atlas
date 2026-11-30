// Screenshot helper for design review and portfolio captures.
//
//   node scripts/shot.mjs <url-or-file> <out.jpg|out.png> [options]
//
//   --w 1440 --h 900     viewport in CSS pixels (default 1440 x 900)
//   --mobile             touch device, mobile user agent (use with --w 390 --h 844)
//   --scale 2            device pixel ratio (default 1)
//   --full               capture the whole page instead of the first screen
//   --reduce             emulate prefers-reduced-motion: reduce
//   --dark               emulate prefers-color-scheme: dark
//   --wait 600           extra wait in ms before the capture (default 500)
//   --max-kb 240         for .jpg output: lower quality until the file fits (default 240)
//   --do <step>          repeatable, run in order before the capture:
//                          click:<css selector>   key:<Key>   wait:<ms>   scroll:<y>   eval:<js>
//   --print "<js>"       print the JSON value of a page expression (measure sizes, boxes, colours)
//
// A path that is not http(s) is opened as a local file; a query string after it is kept.
// Prints the saved size, any console errors, and whether the page overflows sideways.

import { chromium } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("usage: node scripts/shot.mjs <url-or-file> <out> [options]");
  process.exit(2);
}
const [target, out, ...rest] = args;
const opt = { w: 1440, h: 900, scale: 1, wait: 500, maxKb: 240, steps: [] };
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a === "--mobile") opt.mobile = true;
  else if (a === "--full") opt.full = true;
  else if (a === "--reduce") opt.reduce = true;
  else if (a === "--dark") opt.dark = true;
  else if (a === "--w") opt.w = Number(rest[++i]);
  else if (a === "--h") opt.h = Number(rest[++i]);
  else if (a === "--scale") opt.scale = Number(rest[++i]);
  else if (a === "--wait") opt.wait = Number(rest[++i]);
  else if (a === "--max-kb") opt.maxKb = Number(rest[++i]);
  else if (a === "--do") opt.steps.push(rest[++i]);
  else if (a === "--print") opt.print = rest[++i];
  else {
    console.error("unknown option " + a);
    process.exit(2);
  }
}

function toUrl(t) {
  if (/^https?:\/\//i.test(t)) return t;
  const q = t.indexOf("?");
  const file = q === -1 ? t : t.slice(0, q);
  const query = q === -1 ? "" : t.slice(q);
  return pathToFileURL(path.resolve(file)).href + query;
}

async function launch() {
  try {
    return await chromium.launch();
  } catch {
    // The bundled browser is not downloaded on this machine: use the installed Chrome.
    return await chromium.launch({ channel: "chrome" });
  }
}

const browser = await launch();
const context = await browser.newContext({
  viewport: { width: opt.w, height: opt.h },
  deviceScaleFactor: opt.scale,
  isMobile: !!opt.mobile,
  hasTouch: !!opt.mobile,
  reducedMotion: opt.reduce ? "reduce" : "no-preference",
  colorScheme: opt.dark ? "dark" : "light",
  userAgent: opt.mobile
    ? "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36"
    : undefined,
});
const page = await context.newPage();
const problems = [];
page.on("console", (m) => m.type() === "error" && problems.push("console: " + m.text().slice(0, 200)));
page.on("pageerror", (e) => problems.push("pageerror: " + String(e.message).slice(0, 200)));

await page.goto(toUrl(target), { waitUntil: "load", timeout: 45000 });
await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
for (const step of opt.steps) {
  const i = step.indexOf(":");
  const kind = step.slice(0, i);
  const value = step.slice(i + 1);
  if (kind === "click") await page.click(value, { timeout: 8000 });
  else if (kind === "key") await page.keyboard.press(value);
  else if (kind === "wait") await page.waitForTimeout(Number(value));
  else if (kind === "scroll") await page.evaluate((y) => window.scrollTo(0, y), Number(value));
  else if (kind === "eval") await page.evaluate(value);
  else throw new Error("unknown step " + step);
}
await page.waitForTimeout(opt.wait);

if (opt.print) {
  // --print "<js expression>": print its JSON value, for measuring type sizes, boxes or contrast.
  const value = await page.evaluate(opt.print).catch((e) => "print failed: " + e.message);
  console.log("PRINT " + JSON.stringify(value));
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const png = await page.screenshot({ fullPage: !!opt.full, type: "png" });
await browser.close();

fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
if (/\.jpe?g$/i.test(out)) {
  let buf;
  let img = sharp(png);
  for (const q of [78, 70, 62, 54, 46]) {
    buf = await img.clone().jpeg({ quality: q, mozjpeg: true }).toBuffer();
    if (buf.length <= opt.maxKb * 1024) break;
  }
  if (buf.length > opt.maxKb * 1024) {
    const meta = await sharp(png).metadata();
    buf = await sharp(png).resize({ width: Math.round(meta.width * 0.75) }).jpeg({ quality: 60, mozjpeg: true }).toBuffer();
  }
  fs.writeFileSync(out, buf);
} else {
  fs.writeFileSync(out, png);
}
const kb = Math.round(fs.statSync(out).size / 1024);
console.log(`saved ${out} (${opt.w}x${opt.h}${opt.mobile ? " mobile" : ""}, ${kb} KB)`);
console.log(overflow > 1 ? `SIDEWAYS OVERFLOW: page is ${overflow}px wider than the viewport` : "no sideways overflow");
console.log(problems.length ? problems.slice(0, 6).join("\n") : "no console errors");
