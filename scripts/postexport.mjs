// Runs after `next build` (npm "postbuild").
//
// The client router prefetches one small data file per page segment and asks for it by a flat name,
// for example en/__next.$d$locale.__PAGE__.txt. The exporter builds that name by replacing "/" with ".",
// so on Windows, where the collected paths use "\", it writes nested folders instead
// (en/__next.$d$locale/__PAGE__.txt) and every prefetch answers 404. Navigation still works because the
// router falls back to the full page, but the console fills with errors and prefetching is lost.
// A build on Linux or macOS is already flat, and this script then finds nothing to do.

import fs from "node:fs";
import path from "node:path";

const out = path.resolve(process.env.DAW_EXPORT_DIR || "out");
if (!fs.existsSync(out)) process.exit(0);

let moved = 0;

function flatten(dir, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) flatten(full, `${prefix}.${entry.name}`);
    else {
      fs.renameSync(full, `${prefix}.${entry.name}`);
      moved += 1;
    }
  }
  fs.rmdirSync(dir);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) flatten(full, full);
    else if (entry.name !== "_next") walk(full);
  }
}

walk(out);
if (moved) console.log(`postexport: flattened ${moved} segment prefetch files`);
