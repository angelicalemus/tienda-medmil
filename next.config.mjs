/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ["@caeher/meridian-ui"],
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
