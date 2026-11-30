// Mobile performance check: a phone viewport on throttled "slow 4G" with a 4x slower CPU.
// Reports LCP, CLS, the LCP element and the bytes transferred, per page.
//
//   node scripts/perf.mjs [baseUrl]      (default http://localhost:3211/daw-travel-atlas)

import { chromium } from "@playwright/test";

const base = (process.argv[2] ?? "http://localhost:3211/daw-travel-atlas").replace(/\/$/, "");
const pages = ["/en/", "/ar/", "/en/istanbul/dusk/route/", "/ar/fieldbook/"];

let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: "chrome" });
}

for (const p of pages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let bytes = 0;
  cdp.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength));
  await page.addInitScript(() => {
    window.__lcp = { t: 0, el: "" };
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__lcp = { t: e.startTime, el: e.element ? e.element.tagName + "." + (e.element.className || "") : e.url };
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const t0 = Date.now();
  await page.goto(base + p, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({ lcp: Math.round(window.__lcp.t), el: window.__lcp.el, cls: +window.__cls.toFixed(3), fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0) }));
  console.log(`${p.padEnd(28)} FCP ${r.fcp}ms  LCP ${r.lcp}ms  CLS ${r.cls}  ${Math.round(bytes / 1024)} KB  load ${Date.now() - t0}ms  LCP element ${r.el}`);
  await ctx.close();
}
await browser.close();
