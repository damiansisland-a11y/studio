import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export', // This is the "Static" command
  distDir: 'out',   // This tells GitHub where the files are
  basePath: '/studio', 
  images: {
    unoptimized: true, 
  },
};

export default nextConfig;
