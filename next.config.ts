import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/website-traffic-exchange',
        has: [
          {
            type: 'query',
            key: 'q',
          },
        ],
        destination: '/website-traffic-exchange',
        permanent: true,
      },
      {
        source: '/youtube-watch-exchange',
        destination: '/website-traffic-exchange',
        permanent: true,
      },
      {
        source: '/instagram-engagement',
        destination: '/website-traffic-exchange',
        permanent: true,
      },
      {
        source: '/tiktok-engagement',
        destination: '/website-traffic-exchange',
        permanent: true,
      },
      {
        source: '/app/platforms',
        destination: '/app',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
