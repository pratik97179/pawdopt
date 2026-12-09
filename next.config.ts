import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bundling ws breaks its native buffer helpers, which the Neon driver needs.
  serverExternalPackages: ["ws"],
};

export default nextConfig;
