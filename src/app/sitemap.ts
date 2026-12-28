import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalogue";
import { policies } from "@/lib/policies";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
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
