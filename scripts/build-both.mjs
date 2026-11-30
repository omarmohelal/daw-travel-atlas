// Builds the four art directions into one export, so they can be compared at four addresses:
//   <base>/        Cinema (the default)
//   <base>/hours/  Three Hours
//   <base>/guide/  Guide
//   <base>/horizon/  Horizon
//
//   NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas NEXT_PUBLIC_SITE_URL=https://omarmohelal.github.io node scripts/build-both.mjs

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "out");
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const extras = ["hours", "guide", "horizon"];
const held = (design) => path.join(root, `.out-${design}`);

const build = (design, basePath) =>
  execSync("npm run build", {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, NEXT_PUBLIC_DESIGN: design, NEXT_PUBLIC_COMPARE: "1", NEXT_PUBLIC_BASE_PATH: basePath },
  });

for (const design of extras) {
  fs.rmSync(held(design), { recursive: true, force: true });
  build(design, `${base}/${design}`);
  fs.renameSync(out, held(design));
}
build("cinema", base);
for (const design of extras) fs.renameSync(held(design), path.join(out, design));
console.log("built: cinema at", base || "/", "and", extras.map((d) => `${d} at ${base}/${d}`).join(", "));
