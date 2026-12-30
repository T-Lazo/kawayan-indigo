import type { NextConfig } from "next";
import { provider } from "./src/lib/checkout/config";

/**
 * Checkout and order pages that Shopify still hosts. Links to them on this domain are in emails that
 * customers already have. These stay temporary, so browsers don't remember them.
 */
const shopifyPages = [
  "/cart/c/:path*",
  "/cart/:items(\\d+:\\d+.*)",
  "/checkouts/:path*",
  "/:shop(\\d+)/:path*",
  "/account/:path*",
  "/customer_authentication/:path*",
  "/gift_cards/:path*",
];

/**
 * Set this to true about a month after the domain has moved, so search engines swap the old links for
 * the new ones. Browsers never forget a permanent redirect, so until then the domain can still go back.
 */
const moveSettled = false;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The hero and the About photos use 90 to keep fine detail crisp, and the hero uses 60 on phones
  // to load quickly. Every other photo uses 75.
  images: {
    qualities: [60, 75, 90],
    // Photos of styles that exist only in Shopify.
    remotePatterns: provider === "shopify" ? [{ protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" }] : [],
  },
  // Test deployments stay out of search results. The live domain is unaffected.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.(vercel|netlify)\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // Old Shopify routes keep working after the move.
  async redirects() {
    return [
      { source: "/pages/products", destination: "/shop", permanent: moveSettled },
      { source: "/products/k1indigo", destination: "/products/haligi-01", permanent: moveSettled },
      { source: "/collections/:collection/products/:handle", destination: "/products/:handle", permanent: moveSettled },
      { source: "/collections/haligi-01", destination: "/products/haligi-01", permanent: moveSettled },
      { source: "/collections/black-friday-jeans", destination: "/products/binakol", permanent: moveSettled },
      { source: "/collections/:path*", destination: "/shop", permanent: moveSettled },
      { source: "/pages/about-us", destination: "/about", permanent: moveSettled },
      { source: "/pages/demim-care", destination: "/denim-care", permanent: moveSettled },
      { source: "/pages/contact", destination: "/contact", permanent: moveSettled },
      { source: "/pages/home", destination: "/", permanent: moveSettled },
      { source: "/blogs/:path*", destination: "/", permanent: moveSettled },
      { source: "/search", destination: "/shop", permanent: moveSettled },
      { source: "/cart", destination: "/shop", permanent: false },
      ...(provider === "shopify"
        ? shopifyPages.map((source) => ({
            source,
            destination: `https://${process.env.SHOPIFY_STORE_DOMAIN}${source.replace(/\(.*\)/, "")}`,
            permanent: false,
          }))
        : []),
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
