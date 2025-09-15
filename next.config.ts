import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  eslint: {
    // ✅ do not fail production builds on ESLint errors
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
