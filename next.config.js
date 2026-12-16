/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        // Supabase Storage — product images uploaded via admin panel
        protocol: 'https',
        hostname: 'bpfidmeqsdfywvuoeplh.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
      {
        // Unsplash — placeholder images for seed data
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
}

module.exports = nextConfig
