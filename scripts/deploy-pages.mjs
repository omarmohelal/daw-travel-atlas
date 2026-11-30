// Publish the static export to the gh-pages branch, which GitHub Pages serves.
//
//   NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas NEXT_PUBLIC_SITE_URL=https://omarmohelal.github.io npm run build
//   node scripts/deploy-pages.mjs
//
// Adds one ordinary commit on top of gh-pages (never a force push), named after the main commit it was built from.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "out");
if (!fs.existsSync(path.join(out, "index.html"))) throw new Error("out/ is missing: run the build first");

const git = (args, cwd = root) => execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "inherit"] }).toString().trim();
const remote = git(["remote", "get-url", "origin"]);
const sha = git(["rev-parse", "--short", "HEAD"]);
if (git(["status", "--porcelain"])) console.warn("note: the working tree has uncommitted changes; the build may not match", sha);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "daw-pages-"));
git(["clone", "--quiet", "--depth", "1", "--branch", "gh-pages", remote, dir]);
for (const name of fs.readdirSync(dir)) if (name !== ".git") fs.rmSync(path.join(dir, name), { recursive: true, force: true });
fs.cpSync(out, dir, { recursive: true });
fs.writeFileSync(path.join(dir, ".nojekyll"), "");

git(["add", "-A"], dir);
if (!git(["status", "--porcelain"], dir)) {
  console.log("gh-pages already matches this build");
} else {
  git(["commit", "--quiet", "-m", `Static build of main ${sha}`], dir);
  git(["push", "--quiet", "origin", "gh-pages"], dir);
  console.log(`published ${sha} to gh-pages`);
}
fs.rmSync(dir, { recursive: true, force: true });
