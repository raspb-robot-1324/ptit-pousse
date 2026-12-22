/** @type {import('next').NextConfig} */

/* The new site was tried out at /v2 and /v3 before it became the main one. Those links now land on the real pages. */
const trial = [
  { source: '/v2/index.html', has: [{ type: 'query', key: 'lang', value: 'fr' }], destination: '/fr/' },
  { source: '/v3', has: [{ type: 'query', key: 'lang', value: 'fr' }], destination: '/fr/' },
  { source: '/v2/index.html', destination: '/' },
  { source: '/v2', destination: '/' },
  { source: '/v3', destination: '/' },
  { source: '/v2/en', destination: '/' },
  { source: '/v2/fr', destination: '/fr/' },
  { source: '/v2/en/:path+', destination: '/:path+/' },
  { source: '/v2/fr/:path+', destination: '/fr/:path+/' },
];

const nextConfig = {
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  async redirects() {
    return [
      ...trial.map((r) => ({ ...r, permanent: true })),
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/', destination: '/', permanent: true },
      { source: '/en/:path+/', destination: '/:path+/', permanent: true },
      { source: '/en/:path+', destination: '/:path+/', permanent: true },
    ];
  },
};

export default nextConfig;
