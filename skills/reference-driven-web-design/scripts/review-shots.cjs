// Screenshots every path at five widths and reports sideways overflow.
//
//   node review-shots.cjs <project-dir> <out-dir> <base-url> [paths.json]
//
// <project-dir>  absolute path of a project that has `playwright` (or `@playwright/test`) installed
// <out-dir>      absolute folder for the JPEGs (created if missing)
// <base-url>     for example http://localhost:3000/
// paths.json     optional: ["", "ar/", "en/istanbul/dusk/"]; default is the base url alone
//
// Reduced motion is on so that every shot is of a settled page.

const path = require("node:path");
const fs = require("node:fs");

const [projectDir, outDir, baseUrl, pathsFile] = process.argv.slice(2);
if (!projectDir || !outDir || !baseUrl) {
  console.error("usage: node review-shots.cjs <project-dir> <out-dir> <base-url> [paths.json]");
  process.exit(2);
}

const load = (name) => {
  try {
    return require(require.resolve(name, { paths: [projectDir] }));
  } catch {
    return null;
  }
};
// The test runner's copy comes first: it is the one whose browser the project has already downloaded.
const pw = load("@playwright/test") || load("playwright");
if (!pw) {
  console.error("playwright is not installed in", projectDir);
  process.exit(2);
}

const WIDTHS = [
  [360, 780],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
];
const paths = pathsFile ? JSON.parse(fs.readFileSync(pathsFile, "utf8")) : [""];
const slug = (p) => (p.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home");

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  // No downloaded browser for this Playwright version: use the Chrome or Edge already on the machine.
  let browser;
  for (const options of [{}, { channel: "chrome" }, { channel: "msedge" }]) {
    browser = await pw.chromium.launch(options).catch(() => null);
    if (browser) break;
  }
  if (!browser) {
    console.error("no browser could be started; run `npx playwright install chromium` in", projectDir);
    process.exit(2);
  }
  const overflow = [];
  for (const [width, height] of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "reduce",
      isMobile: width < 700,
      hasTouch: width < 700,
    });
    const page = await context.newPage();
    for (const p of paths) {
      const url = new URL(p, baseUrl).href;
      await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 1) overflow.push(`${url} at ${width}: ${wide}px wider than the screen`);
      await page.screenshot({ path: path.join(outDir, `${slug(p)}-${width}.jpg`), type: "jpeg", quality: 80 });
    }
    await context.close();
  }
  await browser.close();
  console.log(`shots: ${paths.length * WIDTHS.length} in ${outDir}`);
  console.log(overflow.length ? `overflow:\n${overflow.join("\n")}` : "overflow: none");
})();
