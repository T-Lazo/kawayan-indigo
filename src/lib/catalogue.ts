import { provider } from "@/lib/checkout/config";
import { getListing } from "@/lib/checkout/shopify";
import { type Product, products } from "@/lib/products";

/**
 * Every style as it can be ordered now. With Shopify connected, its price, stock and sizes replace the
 * ones in `products.ts`, which stay as the fallback if Shopify can't be reached.
 */
export const getProducts = () => Promise.all(products.map(current));

async function current(product: Product): Promise<Product> {
  if (provider !== "shopify") return product;
  const listing = await getListing(product.shopifyHandle ?? product.handle);
  if (!listing) return product;
  return {
    ...product,
    price: listing.price ?? product.price,
    available: listing.available,
    options: { ...product.options, ...listing.options },
  };
}
