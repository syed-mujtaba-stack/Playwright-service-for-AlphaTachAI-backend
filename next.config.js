/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: [],
  },
  // Increase timeout for API routes
  experimental: {
    serverActions: {
      maxDuration: 60,
    },
  },
}

module.exports = nextConfig
