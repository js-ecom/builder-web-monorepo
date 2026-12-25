import type { NextConfig } from "next";

const assetPrefix =
  process.env.NODE_ENV === "production"
    ? "https://builder-web-three.vercel.app"
    : undefined;

const nextConfig: NextConfig = {
  output: "standalone",
  assetPrefix,
  transpilePackages: ["@jsweb/database", "@jsweb/pi-sdk-extension"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, HEAD, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "*" },
        ],
      },
    ];
  },
};

export default nextConfig;