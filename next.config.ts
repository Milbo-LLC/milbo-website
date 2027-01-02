import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/process", destination: "/#studio", permanent: false }];
  },
};
export default nextConfig;
