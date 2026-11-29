/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/', destination: '/', permanent: true },
      { source: '/en/:path+/', destination: '/:path+/', permanent: true },
      { source: '/en/:path+', destination: '/:path+/', permanent: true },
    ];
  },
};

export default nextConfig;
