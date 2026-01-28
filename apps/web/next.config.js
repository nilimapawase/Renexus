const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@renexus/ui", "@renexus/utils", "@renexus/types"],
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  },
  images: {
    domains: ['images.unsplash.com'],
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  webpack: (config, { isServer }) => {
    // Add the packages to the resolve modules
    config.resolve.modules = [
      ...config.resolve.modules,
      path.resolve(__dirname, '../../packages')
    ];
    
    // Add alias for each workspace package
    config.resolve.alias = {
      ...config.resolve.alias,
      '@renexus/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@renexus/utils': path.resolve(__dirname, '../../packages/utils/src'),
      '@renexus/types': path.resolve(__dirname, '../../packages/types/src')
    };
    
    return config;
  },
  experimental: {
    externalDir: true
  },
  server: {
    port: 3000
  }
};

module.exports = nextConfig; 