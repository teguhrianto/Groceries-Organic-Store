import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@freshcery/core", "@freshcery/react"],
};

export default nextConfig;
