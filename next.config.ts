import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'ftp.goit.study' },
      { protocol: 'https', hostname: 'ac.goit.global' },
    ],
  },
  reactCompiler: true,

  async rewrites() {
    return {
      fallback: [
        {
          source: '/api/:path*',
          destination:
            'https://project-shchodentsi-api.onrender.com/api/:path*',
        },
      ],
    };
  },
};

export default nextConfig;
