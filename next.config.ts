/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  redirects: async () => [
    {
      source: "/shop/:id",
      destination: "/products/:id",
      permanent: true,
    },
    {
      source: "/old-help/:path*",
      destination: "/help/:path*",
      permanent: true,
    },
  ],
  rewrites: async () => [
    {
      source: "/s/:slug",
      destination: "/vendors/:slug",
    },
  ],
};

export default nextConfig;
