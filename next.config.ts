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
              : process.env.NEXT_PUBLIC_DESIGN === "cinema"
                ? "./src/app/fonts-cinema.ts"
                : "./src/app/fonts-table.ts",
      // Light Table has a stylesheet of its own; the other four share the original one and their overrides.
      "daw-styles":
        process.env.NEXT_PUBLIC_DESIGN === "table"
          ? "./src/app/styles-table.ts"
          : ["cinema", "hours", "guide", "horizon"].includes(process.env.NEXT_PUBLIC_DESIGN ?? "")
            ? "./src/app/styles-classic.ts"
            : "./src/app/styles-day.ts",
    },
  },
  // The whole site is a static export: `next build` writes plain files to out/, which any file host can serve.
  output: "export",
  // scripts/build-one.mjs exports a single art direction to a folder of its own and copies it into out/.
  ...(process.env.DAW_EXPORT_DIR ? { distDir: process.env.DAW_EXPORT_DIR } : {}),
  // /en/cairo/dusk/ is written as en/cairo/dusk/index.html. GitHub Pages needs that shape, because
  // en/cairo/dusk.html next to a folder en/cairo/dusk/ is not served at the address without the slash.
  trailingSlash: true,
  // Empty locally. Set NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas when building for GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  // One 404 page for addresses that match no route (the root layout sits under [locale]).
  experimental: { globalNotFound: true },
};

export default nextConfig;
