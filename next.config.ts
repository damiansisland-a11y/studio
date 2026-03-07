/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/studio',
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
