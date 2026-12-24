import { cacheLife } from "next/cache";
import type { Product } from "@/lib/products";

const API_VERSION = "2026-10";

/** Asks the Storefront API. Products and carts need no token, so the private one is optional. */
async function storefront<T>(query: string, variables: Record<string, unknown>, buyerIp?: string | null): Promise<T> {
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  const response = await fetch(`https://${process.env.SHOPIFY_STORE_DOMAIN}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { "Shopify-Storefront-Private-Token": token }),
      ...(buyerIp && { "Shopify-Storefront-Buyer-IP": buyerIp }),
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Shopify answered with status ${response.status}`);
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(errors.map((e: { message: string }) => e.message).join("; "));
  return data;
}

type Listing = {
  /** Missing when the product isn't published in Shopify. */
  price?: number;
  available: boolean;
  options: Partial<Pick<Product["options"], "waist" | "inseam" | "fit">>;
};

/**
 * Price, stock and sizes from Shopify, refreshed about once a minute. Sizes come back only if they are
 * set up as product options there. A product that isn't published counts as sold out. Returns null when
 * Shopify can't be reached.
 */
export async function getListing(handle: string): Promise<Listing | null> {
  "use cache";
  cacheLife("minutes");

  type Data = {
    product: {
      availableForSale: boolean;
      options: { name: string; optionValues: { name: string }[] }[];
      priceRange: { minVariantPrice: { amount: string } };
    } | null;
  };

  try {
    const { product } = await storefront<Data>(
      `query Listing($handle: String!) {
        product(handle: $handle) {
          availableForSale
          options { name optionValues { name } }
          priceRange { minVariantPrice { amount } }
        }
      }`,
      { handle },
    );
    if (!product) {
      console.error(`Shopify has no published product with the handle "${handle}"`);
      return { available: false, options: {} };
    }
    const values = (name: string) =>
      product.options.find((o) => o.name.toLowerCase() === name)?.optionValues.map((v) => v.name);
    const waist = values("waist")?.map(Number);
    const inseam = values("inseam")?.map(Number);
    const fit = values("style");
    return {
      price: Number(product.priceRange.minVariantPrice.amount),
      available: product.availableForSale,
      options: { ...(waist && { waist }), ...(inseam && { inseam }), ...(fit && { fit }) },
    };
  } catch (error) {
    console.error(`Couldn't read "${handle}" from Shopify`, error);
    return null;
  }
}
