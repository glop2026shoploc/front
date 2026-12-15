import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
      allowedOrigins: ["172.28.100.20", "localhost:8080"],
    },
  },
};

export default nextConfig;
