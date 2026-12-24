import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The hero and the About photos use 90 to keep fine detail crisp, and the hero uses 60 on phones
  // to load quickly. Every other photo uses 75.
  images: { qualities: [60, 75, 90] },
  // Test deployments stay out of search results. The live domain is unaffected.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // Old Shopify routes keep working after the move.
  async redirects() {
    return [
      { source: "/pages/products", destination: "/shop", permanent: true },
      { source: "/collections/all", destination: "/shop", permanent: true },
      { source: "/products/k1indigo", destination: "/products/haligi-01", permanent: true },
      { source: "/pages/about-us", destination: "/about", permanent: true },
      { source: "/pages/demim-care", destination: "/denim-care", permanent: true },
      { source: "/pages/contact", destination: "/contact", permanent: true },
      { source: "/pages/home", destination: "/", permanent: true },
      { source: "/collections/general-clothes-example-products", destination: "/shop", permanent: true },
      { source: "/blogs/news", destination: "/", permanent: true },
    ];
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
