import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { qualities: [75, 90] },
  async redirects() {
    return [
      {
        source: "/chat",
        destination: "/admin/chat",
        permanent: false,
      },
      {
        source: "/testing-grounds",
        destination: "/admin/chat",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
