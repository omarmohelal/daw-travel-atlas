import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root so a lockfile in a parent folder is never picked up by mistake.
  // The display faces belong to the art direction (NEXT_PUBLIC_DESIGN): the alias keeps the other set out of
  // the bundle, so only the faces in use are preloaded. tsconfig maps the same name to the Cinema file for types.
  turbopack: {
    root: __dirname,
    resolveAlias: {
      "daw-display-fonts":
        process.env.NEXT_PUBLIC_DESIGN === "hours"
          ? "./src/app/fonts-hours.ts"
          : process.env.NEXT_PUBLIC_DESIGN === "guide"
            ? "./src/app/fonts-guide.ts"
            : process.env.NEXT_PUBLIC_DESIGN === "horizon"
              ? "./src/app/fonts-horizon.ts"
              : "./src/app/fonts-cinema.ts",
    },
  },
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
