import { cacheLife } from "next/cache";
import { type CheckoutResult, orderDetails, type OrderLine, soldOut } from "@/lib/checkout/order";
import { formatPrice, type Photo, type Product } from "@/lib/products";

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

/**
 * What a choice on the site can be called in Shopify, as a product option or as a tag such as
 * "Fit: Wide leg". The first name is the one written on orders. The website fields come in between.
 */
const CHOICES = {
  waist: ["Waist", "Waist size", "Size"],
  inseam: ["Inseam", "Inseam length", "Length", "Leg length"],
  fit: ["Style", "Fit", "Cut"],
};

/** The website fields a product can have. `scripts/setup-shopify.mjs` adds them to the store. */
const FIELDS = [
  "waist_sizes",
  "inseam_sizes",
  "fit_choices",
  "leather_tag_name",
  "language",
  "short_meaning",
  "full_meaning",
  "denim",
  "how_it_fits",
  "shrinkage",
  "models_wear",
  "quote",
  "quote_link",
  "use_shopify_content",
];

/** As wide as the photos in `public/photos`. */
const PHOTO_WIDTH = 2080;

/** Asks for a name to stamp on the leather tag, unless the website field says otherwise. */
const NAME_TAG = /^name tag$/i;
const NAME_TAG_LENGTH = 10;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Every Shopify name for a choice, given the one written on orders. */
const shopifyNames = (name: string) => Object.values(CHOICES).find(([first]) => same(first, name)) ?? [name];

export type Listing = {
  handle: string;
  name: string;
  price: number;
  available: boolean;
  weight?: string;
  description: string[];
  images: Photo[];
  /** Only the choices that are set up in Shopify. */
  options: Partial<Product["options"]>;
  /** The website fields that are filled in, by key. */
  fields: Record<string, string>;
  /** Why this can't be sold here as a pair of jeans. */
  problem?: string;
};

type ShopifyProduct = {
  handle: string;
  title: string;
  descriptionHtml: string;
  productType: string;
  isGiftCard: boolean;
  /** Tags and website fields can only be read with a token. */
  tags?: string[];
  metafields?: ({ key: string; value: string } | null)[];
  availableForSale: boolean;
  options: { name: string; optionValues: { name: string }[] }[];
  priceRange: { minVariantPrice: { amount: string } };
  images: { nodes: ShopifyImage[] };
};

/**
 * Every product published in Shopify, newest first, refreshed about once a minute. Returns null when
 * Shopify can't be reached.
 */
export async function getListings(): Promise<Listing[] | null> {
  "use cache";
  cacheLife("minutes");

  try {
    const listings = (await readProducts()).map(readListing);
    for (const { name, problem } of listings) {
      if (problem) console.warn(`Shopify's "${name}" can't be shown on the site: ${problem}`);
    }
    return listings;
  } catch (error) {
    console.error("Couldn't read the products from Shopify", error);
    return null;
  }
}

async function readProducts() {
  if (process.env.SHOPIFY_STOREFRONT_TOKEN) {
    try {
      return await askForProducts(true);
    } catch (error) {
      console.error("Couldn't read the website fields and tags, so products are read without them", error);
    }
  }
  return askForProducts(false);
}

/** Shopify limits how much can be asked for without a token, so then there are fewer products and photos. */
async function askForProducts(withFields: boolean) {
  const { products } = await storefront<{ products: { nodes: ShopifyProduct[] } }>(
    `query Listings($count: Int!, $photos: Int!, $photoWidth: Int!${withFields ? ", $fields: [HasMetafieldsIdentifier!]!" : ""}) {
      products(first: $count, sortKey: CREATED_AT, reverse: true) {
        nodes {
          handle
          title
          descriptionHtml
          productType
          isGiftCard
          availableForSale
          options { name optionValues { name } }
          priceRange { minVariantPrice { amount } }
          images(first: $photos) {
            nodes { url(transform: { maxWidth: $photoWidth }) altText width height }
          }
          ${withFields ? "tags metafields(identifiers: $fields) { key value }" : ""}
        }
      }
    }`,
    {
      count: withFields ? 100 : 40,
      photos: withFields ? 20 : 12,
      photoWidth: PHOTO_WIDTH,
      ...(withFields && { fields: FIELDS.map((key) => ({ namespace: "website", key })) }),
    },
  );
  return products.nodes;
}

/** One entry of a list kept in Shopify, by field key. */
export type Entry = Record<string, { value: string; image?: Photo; images?: Photo[] }>;

type ShopifyImage = { url: string; altText: string | null; width: number; height: number };

/**
 * The entries of one type, such as "website_texts", refreshed as often as products. Returns null when
 * they can't be read.
 */
export async function getEntries(type: string): Promise<Entry[] | null> {
  "use cache";
  cacheLife("minutes");

  type File = { image?: ShopifyImage | null };
  type Field = { key: string; value: string | null; reference: File | null; references: { nodes: File[] } | null };
  try {
    const { metaobjects } = await storefront<{ metaobjects: { nodes: { fields: Field[] }[] } }>(
      `query Entries($type: String!, $photoWidth: Int!) {
        metaobjects(type: $type, first: 50) {
          nodes {
            fields {
              key
              value
              reference { ...Picture }
              references(first: 20) { nodes { ...Picture } }
            }
          }
        }
      }
      fragment Picture on MediaImage {
        image { url(transform: { maxWidth: $photoWidth }) altText width height }
      }`,
      { type, photoWidth: PHOTO_WIDTH },
    );
    return metaobjects.nodes.map(({ fields }) =>
      Object.fromEntries(
        fields.map(({ key, value, reference, references }) => [
          key,
          {
            value: value?.trim() ?? "",
            ...(reference?.image && { image: readPhoto(reference.image, "") }),
            ...(references && { images: references.nodes.flatMap(({ image }) => (image ? [readPhoto(image, "")] : [])) }),
          },
        ]),
      ),
    );
  } catch (error) {
    console.error(`Couldn't read "${type}" from Shopify`, error);
    return null;
  }
}

/** A list field, which Shopify sends as JSON. Empty lines and repeats are left out. */
export function readList(value?: string): string[] {
  try {
    const list: unknown = JSON.parse(value || "[]");
    if (!Array.isArray(list)) return [];
    return [...new Set(list.map((line) => String(line).trim()).filter(Boolean))];
  } catch {
    return [];
  }
}

/** The link when it is safe to follow: a web address, an email address or a page on this site. */
export function safeLink(link?: string) {
  const clean = link?.trim() ?? "";
  return /^(https?:\/\/[^/]|mailto:|\/(?![/\\]))\S*$/i.test(clean) ? clean : undefined;
}

function readPhoto(image: ShopifyImage, alt: string): Photo {
  const shrink = Math.min(1, PHOTO_WIDTH / image.width);
  return {
    src: image.url,
    width: Math.round(image.width * shrink),
    height: Math.round(image.height * shrink),
    alt: image.altText || alt,
  };
}

function readListing(product: ShopifyProduct): Listing {
  const { tags = [], metafields = [] } = product;
  const name = product.title.trim();
  const description = readLines(product.descriptionHtml);
  const price = Number(product.priceRange.minVariantPrice.amount);
  const fields = Object.fromEntries(
    metafields.flatMap((field) => (field?.value.trim() ? [[field.key, field.value.trim()]] : [])),
  );

  // Shopify's own options come first, because each has its own stock and has to match the cart.
  const choices = (names: string[], field: string, isGood = (value: string) => value.length <= 100) => {
    const option = product.options.find((o) => names.some((n) => same(n, o.name)));
    if (option) return option.optionValues.map((v) => v.name);
    const listed = readList(fields[field]).filter(isGood);
    if (listed.length) return listed.filter((value, i) => listed.findIndex((other) => same(other, value)) === i);
    const tagged = tags.flatMap((tag) => {
      const [label, value] = tag.split(":");
      return value?.trim() && names.some((n) => same(n, label)) ? [value.trim()] : [];
    });
    return tagged.length ? tagged : undefined;
  };
  const sizes = (names: string[], field: string) => {
    const found = choices(names, field, (value) => /^[1-9]\d$/.test(value));
    return found && [...new Set(found.map(Number))].sort((a, b) => a - b);
  };
  const waist = sizes(CHOICES.waist, "waist_sizes");
  const inseam = sizes(CHOICES.inseam, "inseam_sizes");
  const fit = choices(CHOICES.fit, "fit_choices");
  const asksForName = fields.leather_tag_name === "true" || tags.some((tag) => NAME_TAG.test(tag));
  const neverAsks = fields.leather_tag_name === "false";

  return {
    handle: product.handle,
    name,
    price,
    available: product.availableForSale,
    weight: readWeight(`${name} ${description.join(" ")}`),
    description,
    images: product.images.nodes.map((image, i) => readPhoto(image, `${name}, photo ${i + 1}`)),
    options: {
      ...(waist && { waist }),
      ...(inseam && { inseam }),
      ...(fit && { fit }),
      ...((asksForName || neverAsks) && { tagMaxLength: neverAsks ? 0 : NAME_TAG_LENGTH }),
    },
    fields,
    problem: findListingProblem(product, price, [...(waist ?? []), ...(inseam ?? [])]),
  };
}

function findListingProblem(product: ShopifyProduct, price: number, sizes: number[]) {
  if (product.isGiftCard || (product.productType && !/jean|denim|trouser|pants/i.test(product.productType))) {
    return "it isn't a pair of jeans";
  }
  if (!(price > 0)) return "it has no price";
  if (!product.images.nodes.length) return "it has no photos";
  if (!sizes.every((size) => Number.isInteger(size) && size > 0)) {
    return "its waist and inseam sizes must be whole numbers, such as 32";
  }
  const known = Object.values(CHOICES).flat();
  const extra = product.options.find((o) => o.optionValues.length > 1 && !known.some((name) => same(name, o.name)));
  if (extra) return `the site has no way to choose its "${extra.name}"`;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** The description as separate plain lines, one for each paragraph, line break or bullet. */
function readLines(html: string) {
  const lines = html
    .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/\s+/g, " ")
    .replace(/<(br|\/p|\/li|\/h\d|\/div|\/tr)\b[^>]*>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, decimal, hex, word) =>
      word ? (ENTITIES[word.toLowerCase()] ?? whole) : String.fromCodePoint(decimal ? Number(decimal) : parseInt(hex, 16)),
    )
    .split(/[\n•]/)
    .map((line) => line.replace(/\s+/g, " ").replace(/^[\s·*–-]+/, "").trim())
    .filter(Boolean);
  return [...new Set(lines)];
}

/** "15oz selvedge denim", when the text says so. */
function readWeight(text: string) {
  const ounces = text.match(/(\d+(?:\.\d+)?)\s?-?oz\b/i)?.[1];
  const cloth = /selvedge/i.test(text) ? "selvedge denim" : "denim";
  if (ounces) return `${ounces}oz ${cloth}`;
  return cloth === "denim" ? undefined : "Selvedge denim";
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
      // Shopify ignores the names a product doesn't use.
      const options = [...details, ...(line.fit ? [{ name: "Style", value: line.fit }] : [])].flatMap(({ name, value }) =>
        shopifyNames(name).map((shopifyName) => ({ name: shopifyName, value })),
      );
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
        { handle: product.shopifyHandle ?? product.handle, options },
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
      attributes: details
        .filter((d) => !shopifyNames(d.name).some((name) => known.has(name.toLowerCase())))
        .map(({ name, value }) => ({ key: name, value })),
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
