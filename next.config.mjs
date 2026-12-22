/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  /* /v3 is the new site's homepage in its three-colour look. Same files as /v2; the page reads its own address. */
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/v3', destination: '/v2/index.html' },
        { source: '/v3/:file+', destination: '/v2/:file+' },
      ],
    };
  },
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
