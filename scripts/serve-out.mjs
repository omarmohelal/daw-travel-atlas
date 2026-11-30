// Serves the static export in out/ the way GitHub Pages does, with no dependencies.
//
//   node scripts/serve-out.mjs [--port 3211] [--base /daw-travel-atlas] [--root out]
//
// --base serves the site under a sub-path, so a build made with NEXT_PUBLIC_BASE_PATH can be checked
// locally exactly as it will be deployed. Folders answer with their index.html, a folder asked for
// without the trailing slash is redirected to it, and anything missing gets out/404.html with status 404.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const flag = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
const port = Number(flag("--port", process.env.PORT || 3211));
const base = String(flag("--base", process.env.NEXT_PUBLIC_BASE_PATH || "")).replace(/\/$/, "");
const root = path.resolve(flag("--root", "out"));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
};

if (!fs.existsSync(root)) {
  console.error("out/ does not exist. Run `npm run build` first.");
  process.exit(1);
}

function send(res, status, file) {
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  // Hashed build files never change; everything else is revalidated, as on GitHub Pages.
  const cache = file.includes(`${path.sep}_next${path.sep}static${path.sep}`) ? "public, max-age=31536000, immutable" : "public, max-age=600";
  res.writeHead(status, { "Content-Type": type, "Cache-Control": cache });
  fs.createReadStream(file).pipe(res);
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (base) {
      if (pathname === base) {
        res.writeHead(301, { Location: `${base}/${url.search}` });
        return res.end();
      }
      if (!pathname.startsWith(`${base}/`)) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        return res.end(`This server only answers under ${base}/`);
      }
      pathname = pathname.slice(base.length);
    }
    const file = path.join(root, pathname);
    if (!file.startsWith(root)) {
      res.writeHead(400);
      return res.end();
    }
    fs.stat(file, (err, stat) => {
      if (!err && stat.isDirectory()) {
        if (!pathname.endsWith("/")) {
          res.writeHead(301, { Location: `${base}${pathname}/${url.search}` });
          return res.end();
        }
        const index = path.join(file, "index.html");
        if (fs.existsSync(index)) return send(res, 200, index);
      } else if (!err) {
        return send(res, 200, file);
      } else if (fs.existsSync(`${file}.html`)) {
        return send(res, 200, `${file}.html`);
      }
      const missing = path.join(root, "404.html");
      if (fs.existsSync(missing)) return send(res, 404, missing);
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    });
  })
  .listen(port, "127.0.0.1", () => {
    console.log(`DAW static export on http://localhost:${port}${base}/`);
  });
