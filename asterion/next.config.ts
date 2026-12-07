import type { NextConfig } from "next";
import path from "node:path";

// ASTERION_EMBED=1 builds a static copy served by the Kairospedia site under /asterion (see scripts/embed.mjs).
const embed = process.env.ASTERION_EMBED === "1";

const nextConfig: NextConfig = {
  ...(embed ? { output: "export" as const, basePath: "/asterion", trailingSlash: true, images: { unoptimized: true }, env: { NEXT_PUBLIC_EMBED: "1" } } : {}),
  reactStrictMode: true,
  turbopack: { root: path.resolve(process.cwd()) },
  outputFileTracingRoot: path.resolve(process.cwd()),
};

export default nextConfig;
