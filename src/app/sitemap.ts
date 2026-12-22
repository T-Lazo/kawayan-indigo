import type { MetadataRoute } from "next";
import { policies } from "@/lib/policies";
import { products } from "@/lib/products";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/shop",
    ...products.map((p) => `/products/${p.handle}`),
    "/about",
    "/denim-care",
    "/contact",
    ...policies.map((p) => `/policies/${p.slug}`),
  ];
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
