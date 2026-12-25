import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bundling ws breaks its native buffer helpers, which the Neon driver needs.
  serverExternalPackages: ["ws"],
  experimental: {
    viewTransition: true,
    // A listing sends all its photos at once; the default is 1 MB.
    serverActions: { bodySizeLimit: "8mb" },
    // A page seen in the last 30 seconds reopens from memory, so a pet's photo has its tile to return to.
    staleTimes: { dynamic: 30 },
  },
};

export default nextConfig;
