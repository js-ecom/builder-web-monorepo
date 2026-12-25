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
};

export default nextConfig;