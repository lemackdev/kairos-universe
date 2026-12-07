import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Asterion Intelligence is a static export in public/asterion; map its page URLs to the exported index files.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/asterion", destination: "/asterion/index.html" },
        { source: "/asterion/:page(approach|company|systems|ventures)", destination: "/asterion/:page/index.html" },
      ],
    };
  },
  turbopack: { root: path.resolve(process.cwd(), "..") },
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
};

export default nextConfig;
