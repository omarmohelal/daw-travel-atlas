// Rebuilds one extra art direction inside an existing side-by-side export (out/<design>), leaving the others alone.
//   NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas NEXT_PUBLIC_SITE_URL=https://omarmohelal.github.io node scripts/build-one.mjs table

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const design = process.argv[2];
if (!design) throw new Error("usage: node scripts/build-one.mjs <design>");
const root = path.resolve(import.meta.dirname, "..");
const dir = `.out-${design}`;
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

// The export goes to its own folder (DAW_EXPORT_DIR), so a server that is showing out/ is never interrupted.
fs.rmSync(path.join(root, dir), { recursive: true, force: true });
execSync("npm run build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_DESIGN: design, NEXT_PUBLIC_COMPARE: "1", NEXT_PUBLIC_BASE_PATH: `${base}/${design}`, DAW_EXPORT_DIR: dir },
});
const target = path.join(root, "out", design);
fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(path.join(root, dir), target, { recursive: true });
fs.rmSync(path.join(root, dir), { recursive: true, force: true });
console.log("rebuilt", design, "at", `${base}/${design}`);
