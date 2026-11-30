// Builds both art directions into one export, so they can be compared at two addresses:
//   <base>/        Cinema (the default)
//   <base>/hours/  Three Hours
//
//   NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas NEXT_PUBLIC_SITE_URL=https://omarmohelal.github.io node scripts/build-both.mjs

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "out");
const held = path.join(root, ".out-hours");
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

const build = (design, basePath) =>
  execSync("npm run build", {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, NEXT_PUBLIC_DESIGN: design, NEXT_PUBLIC_COMPARE: "1", NEXT_PUBLIC_BASE_PATH: basePath },
  });

fs.rmSync(held, { recursive: true, force: true });
build("hours", `${base}/hours`);
fs.renameSync(out, held);
build("cinema", base);
fs.renameSync(held, path.join(out, "hours"));
console.log("built: cinema at", base || "/", "and hours at", `${base}/hours`);
