import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root so a lockfile in a parent folder is never picked up by mistake.
  turbopack: { root: __dirname },
  // The whole site is a static export: `next build` writes plain files to out/, which any file host can serve.
  output: "export",
  // /en/cairo/dusk/ is written as en/cairo/dusk/index.html. GitHub Pages needs that shape, because
  // en/cairo/dusk.html next to a folder en/cairo/dusk/ is not served at the address without the slash.
  trailingSlash: true,
  // Empty locally. Set NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas when building for GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  // One 404 page for addresses that match no route (the root layout sits under [locale]).
  experimental: { globalNotFound: true },
};

export default nextConfig;
