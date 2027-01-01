import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/contact", destination: "/#contact", permanent: false },
      { source: "/process", destination: "/#studio", permanent: false },
    ];
  },
};

export default nextConfig;
