import { provider } from "@/lib/checkout/config";
import { getListings, type Listing, readList, safeLink } from "@/lib/checkout/shopify";
import { type Product, products } from "@/lib/products";

/** Sizes for a style whose Shopify product doesn't list its own. Every style so far comes in these. */
const USUAL_SIZES = { waist: [30, 32, 34, 36, 38], inseam: [28, 29, 30, 31, 32] };

/** The last list Shopify gave us, kept so a short outage doesn't take new styles off the site. */
let lastSeen: Product[] | null = null;

/**
 * Every style on sale, newest first. With Shopify connected, its published products decide which styles
 * there are. The ones in `products.ts` take price, stock and sizes from Shopify, and keep their own
 * name, description and photos unless the product says to use Shopify's. Any other style is built from
 * its Shopify product. If Shopify can't be reached, this is the last list it gave, or `products.ts` as
 * it stands.
 */
export async function getProducts(): Promise<Product[]> {
  if (provider !== "shopify") return products;
  const listings = await getListings();
  if (!listings) return lastSeen ?? products;

  const current = listings.map((listing) => {
    const written = products.find((p) => [p.shopifyHandle, p.handle].includes(listing.handle));
    return written ? refresh(written, listing) : build(listing);
  });
  // Two Shopify products can point at one written style. The newest wins.
  lastSeen = current.filter((p, i) => p && current.findIndex((q) => q?.handle === p.handle) === i) as Product[];
  return lastSeen;
}

function refresh(written: Product, listing: Listing): Product {
  const { handle, name, price, available, description, images, options, fields, problem } = listing;
  const product = {
    ...written,
    shopifyHandle: handle,
    price: price || written.price,
    available,
    options: { ...written.options, ...(!problem && options) },
    ...readFields(fields, written),
  };
  if (fields.use_shopify_content !== "true") return product;
  return {
    ...product,
    name,
    ...(description.length > 0 && { description }),
    ...(images.length > 0 && { card: images[0], images }),
  };
}

/** Returns null for anything that couldn't be shown or ordered properly. */
function build(listing: Listing): Product | null {
  const { handle, name, price, available, weight, description, images, options, fields, problem } = listing;
  if (problem) return null;
  return {
    handle,
    name,
    price,
    available,
    description,
    options: { ...USUAL_SIZES, fit: [], ...options },
    card: images[0],
    images,
    ...readFields(fields, { weight }),
  };
}

/** The website fields of a product. An empty one keeps what is written, or leaves that part out. */
function readFields(fields: Listing["fields"], written: Partial<Product>) {
  const meaning = {
    language: fields.language ?? written.meaning?.language,
    gloss: fields.short_meaning ?? written.meaning?.gloss,
    definition: fields.full_meaning ?? written.meaning?.definition,
  };
  const fit = readList(fields.how_it_fits);
  const models = readList(fields.models_wear);
  const sizing = {
    fit: fit.length ? fit : (written.sizing?.fit ?? []),
    shrinkage: fields.shrinkage ?? written.sizing?.shrinkage,
    models: models.length ? models : written.sizing?.models,
  };
  const link = safeLink(fields.quote_link);
  // A new quote doesn't take the link of the old one.
  const quote = fields.quote ? { text: fields.quote, href: link } : written.quote && { ...written.quote, ...(link && { href: link }) };

  return {
    weight: fields.denim ?? written.weight,
    meaning: Object.values(meaning).some(Boolean) ? meaning : undefined,
    sizing,
    quote,
  };
}
