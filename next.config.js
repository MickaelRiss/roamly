/** @type {import('next').NextConfig} */
const nextConfig = {
  // Empty turbopack config satisfies Next.js 16 Turbopack default
  turbopack: {},
  // Kept for explicit --webpack builds: exclude phaser from server bundle
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [...(config.externals || []), "phaser"];
    }
    return config;
  },
};

module.exports = nextConfig;
