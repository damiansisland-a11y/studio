import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  distDir: 'out',
  basePath: '/studio',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
