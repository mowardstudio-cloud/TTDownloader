import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.tiktokcdn.com",
      },
      {
        protocol: "https",
        hostname: "**.tiktokcdn-us.com",
      },
      {
        protocol: "https",
        hostname: "p16-sign.tiktokcdn-us.com",
      },
      {
        protocol: "https",
        hostname: "p19-sign.tiktokcdn-us.com",
      },
      {
        protocol: "https",
        hostname: "**.musical.ly",
      },
      {
        protocol: "https",
        hostname: "**.tiktok.com",
      },
      // tikwm CDN
        {
        protocol: "https",
        hostname: "**.tikwm.com",
      },
      {
        protocol: "https",
        hostname: "tikwm.com",
      },
    ],
  },
};

export default nextConfig;
