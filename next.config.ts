import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.BACKEND_URL || 'https://project-shchodentsi-api.onrender.com'}/:path*`,
      },
    ]
  },
};

export default nextConfig;