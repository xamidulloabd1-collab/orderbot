import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    instantInsights: {
      validationLevel: 'manual-warning',
    },
  },
};

export default nextConfig;
