import { cacheLife } from "next/cache";
import { type CheckoutResult, orderDetails, type OrderLine, soldOut } from "@/lib/checkout/order";
import { formatPrice, type Product } from "@/lib/products";

const API_VERSION = "2026-10";

type Option = { name: string; value: string };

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
    signal: AbortSignal.timeout(5000),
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

/** Makes a Shopify cart from the bag and returns its checkout link. Price and stock are read live. */
export async function createShopifyCheckout(
  order: { line: OrderLine; product: Product }[],
  { buyerIp, host, discount }: { buyerIp: string | null; host: string; discount?: string },
): Promise<CheckoutResult> {
  type Variant = { id: string; availableForSale: boolean; price: { amount: string }; selectedOptions: Option[] };

  const rows = await Promise.all(
    order.map(async ({ line, product }) => {
      const details = orderDetails(line, product);
      const { product: found } = await storefront<{
        product: { variants: { nodes: Variant[] }; variantBySelectedOptions: Variant | null } | null;
      }>(
        `query Variant($handle: String!, $options: [SelectedOptionInput!]!) {
          product(handle: $handle) {
            variants(first: 2) { nodes { ...Fields } }
            variantBySelectedOptions(selectedOptions: $options, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
              ...Fields
            }
          }
        }
        fragment Fields on ProductVariant {
          id
          availableForSale
          price { amount }
          selectedOptions { name value }
        }`,
        { handle: product.shopifyHandle ?? product.handle, options: details },
        buyerIp,
      );
      // A product without sizes in Shopify has one variant, which never matches the options asked for.
      const variants = found?.variants.nodes ?? [];
      const hasSizes = variants.length > 1;
      return { line, product, details, hasSizes, variant: hasSizes ? found?.variantBySelectedOptions : variants[0] };
    }),
  );

  const changed: { line: OrderLine; product: Product; price: number }[] = [];
  const lines = [];
  for (const { line, product, details, hasSizes, variant } of rows) {
    if (!variant?.availableForSale) return { problem: soldOut(product.name, hasSizes) };
    const price = Number(variant.price.amount);
    if (price !== line.price) changed.push({ line, product, price });
    // Choices that are real Shopify options are part of the variant. The rest go on the order as notes.
    const known = new Set(variant.selectedOptions.map((o) => o.name.toLowerCase()));
    lines.push({
      merchandiseId: variant.id,
      quantity: line.quantity,
      attributes: details.filter((d) => !known.has(d.name.toLowerCase())).map(({ name, value }) => ({ key: name, value })),
    });
  }
  if (changed.length) {
    const [{ product, price }] = changed;
    return {
      problem: {
        message: `${product.name} is now ${formatPrice(price)}. Check your bag, then check out again.`,
        prices: Object.fromEntries(changed.map((c) => [c.line.id, c.price])),
      },
    };
  }

  const { cartCreate } = await storefront<{
    cartCreate: {
      cart: { id: string; checkoutUrl: string } | null;
      userErrors: { message: string }[];
      warnings: { code: string }[];
    };
  }>(
    `mutation Checkout($input: CartInput!) {
      cartCreate(input: $input) {
        cart { id checkoutUrl }
        userErrors { message }
        warnings { code }
      }
    }`,
    // Shopify ignores a code that has expired or doesn't fit the bag.
    { input: { lines, buyerIdentity: { countryCode: "IE" }, discountCodes: discount ? [discount] : [] } },
    buyerIp,
  );
  if (cartCreate.warnings.some((w) => /NOT_ENOUGH_STOCK|OUT_OF_STOCK/.test(w.code))) {
    return { problem: { message: "There aren't that many pairs left. Lower the quantity and try again." } };
  }
  if (!cartCreate.cart || cartCreate.userErrors.length) {
    throw new Error(`Shopify refused the cart: ${cartCreate.userErrors.map((e) => e.message).join("; ")}`);
  }

  const { id, checkoutUrl } = cartCreate.cart;
  const bare = (name: string) => name.replace(/^www\./, "");
  if (bare(new URL(checkoutUrl).host) === bare(host)) {
    throw new Error("Shopify's primary domain is this site. Make the checkout subdomain primary in Shopify instead.");
  }
  return { checkout: { id, url: checkoutUrl } };
}

/** Shopify deletes a cart once it is paid. */
export async function isShopifyCheckoutPaid(id: string) {
  const { cart } = await storefront<{ cart: { id: string } | null }>(`query Cart($id: ID!) { cart(id: $id) { id } }`, { id });
  return cart === null;
}
