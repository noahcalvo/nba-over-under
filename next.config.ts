import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite ships WASM and data files that must load from node_modules at runtime. (Next externalizes `pg` itself.)
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.nba.com", pathname: "/logos/nba/**" }],
  },
  async headers() {
    return [
      // Link pages carry a secret token in the URL: never send it to another site in a Referer header.
      { source: "/i/:token", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      // Theme art: files in public/ are otherwise revalidated on every use.
      {
        source: "/themes/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
