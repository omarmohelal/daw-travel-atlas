// A short walkthrough video: city, then hour, then route, then a saved stop.
//
//   node scripts/record.mjs [baseUrl] [outDir]
//
// Writes a .webm into outDir (default docs/_handback); convert with ffmpeg if an .mp4 is needed.

import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const base = (process.argv[2] ?? "https://omarmohelal.github.io/daw-travel-atlas").replace(/\/$/, "");
const outDir = path.resolve(process.argv[3] ?? "docs/_handback");
fs.mkdirSync(outDir, { recursive: true });

let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: "chrome" });
}
const size = { width: 1280, height: 800 };
const ctx = await browser.newContext({ viewport: size, recordVideo: { dir: outDir, size } });
const page = await ctx.newPage();
const pause = (ms) => page.waitForTimeout(ms);

// Warm the cache first so the recording shows the design, not the network.
await page.goto(`${base}/en/`);
for (const p of ["/en/cairo/dawn/", "/en/cairo/dusk/", "/en/cairo/dusk/route/"]) {
  const warm = await ctx.newPage();
  await warm.goto(base + p, { waitUntil: "load" });
  await warm.close();
}
await page.evaluate(() => localStorage.removeItem("daw:fieldbook:v1"));
await page.goto(`${base}/en/`, { waitUntil: "load" });
await pause(2200);

// 1. City
await page.locator(".cities a", { hasText: "Cairo" }).hover();
await pause(400);
await page.locator(".cities a", { hasText: "Cairo" }).click();
await pause(2600);

// 2. Hour
await page.locator(".arc__label", { hasText: "Dusk" }).hover();
await pause(400);
await page.locator(".arc__label", { hasText: "Dusk" }).click();
await pause(2800);

// 3. Route
await page.locator(".panel .btn--photo").click();
await page.waitForURL(/route/);
await pause(1200);
await page.evaluate(() => document.querySelector(".route")?.scrollIntoView({ behavior: "smooth" }));
await pause(1600);
await page.locator(".pin").nth(1).click();
await pause(1800);

// 4. Saved stop
const save = page.locator(".stop[data-selected] .save");
await save.scrollIntoViewIfNeeded();
await save.hover();
await pause(300);
await save.click();
await pause(1000);
await page.locator(".masthead .nav-link--book").click();
await page.waitForURL(/fieldbook/);
await pause(2200);

const video = page.video();
await ctx.close();
const file = await video.path();
const dest = path.join(outDir, "daw-walkthrough.webm");
fs.renameSync(file, dest);
console.log(dest);
await browser.close();
