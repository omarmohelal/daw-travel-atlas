// Builds the five art directions into one export, so they can be compared at five addresses:
//   <base>/        Cinema (the default)
//   <base>/hours/  Three Hours
//   <base>/guide/  Guide
//   <base>/horizon/  Horizon
//   <base>/table/  Light Table
//
//   NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas NEXT_PUBLIC_SITE_URL=https://omarmohelal.github.io node scripts/build-both.mjs
//
// Each direction is exported to a folder of its own (DAW_EXPORT_DIR) and then copied into out/, so a local server
// that is showing out/ keeps running and out/ is replaced only after every build has succeeded.

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "out");
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const extras = ["hours", "guide", "horizon", "table"];
const held = (design) => path.join(root, `.out-${design}`);

const build = (design, basePath) => {
  fs.rmSync(held(design), { recursive: true, force: true });
  execSync("npm run build", {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, NEXT_PUBLIC_DESIGN: design, NEXT_PUBLIC_COMPARE: "1", NEXT_PUBLIC_BASE_PATH: basePath, DAW_EXPORT_DIR: `.out-${design}` },
  });
};

for (const design of extras) build(design, `${base}/${design}`);
build("cinema", base);

fs.mkdirSync(out, { recursive: true });
for (const entry of fs.readdirSync(out)) fs.rmSync(path.join(out, entry), { recursive: true, force: true });
fs.cpSync(held("cinema"), out, { recursive: true });
for (const design of extras) fs.cpSync(held(design), path.join(out, design), { recursive: true });
for (const design of ["cinema", ...extras]) fs.rmSync(held(design), { recursive: true, force: true });
console.log("built: cinema at", base || "/", "and", extras.map((d) => `${d} at ${base}/${d}`).join(", "));
