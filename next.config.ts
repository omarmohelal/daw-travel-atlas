import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root so a lockfile in a parent folder is never picked up by mistake.
  turbopack: { root: __dirname },
  async redirects() {
    // The atlas opens in English; Arabic lives at /ar.
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  async headers() {
    return [
      {
        // Photographs and maps keep their file names, so cache them for a month rather than for ever.
        source: "/:dir(photos|maps)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },
};

export default nextConfig;
