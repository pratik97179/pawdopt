import type { NextConfig } from "next";

const DAY = 24 * 60 * 60;

const nextConfig: NextConfig = {
  // Bundling ws breaks its native buffer helpers, which the Neon driver needs.
  serverExternalPackages: ["ws"],
  experimental: {
    viewTransition: true,
    // A listing sends all its photos at once; the default is 1 MB and
    // Vercel takes no more than this.
    serverActions: { bodySizeLimit: "4.5mb" },
    // Pages seen or preloaded in the last 5 minutes open from memory. Server actions that change them clear it.
    staleTimes: { dynamic: 300, static: 300 },
  },
  images: { minimumCacheTTL: DAY },
  // Art keeps its name when it is redrawn, so browsers refresh it behind the scenes after a day.
  headers: async () =>
    process.env.NODE_ENV === "production"
      ? [
          {
            source: "/:folder(board|seed|sounds|stage|stickers|walk)/:file*",
            headers: [
              {
                key: "Cache-Control",
                value: `public, max-age=${DAY}, stale-while-revalidate=${30 * DAY}`,
              },
            ],
          },
        ]
      : [],
};

export default nextConfig;
