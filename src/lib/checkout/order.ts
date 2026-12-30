import type { Product } from "@/lib/products";

/** One line of the bag, as the browser sends it. The price is only compared, never charged. */
export type OrderLine = {
  id: string;
  handle: string;
  waist: number;
  inseam: number;
  /** Empty when the style has no choice of fit. */
  fit: string;
  tag?: string;
  quantity: number;
  price: number;
};

/** Something the customer can fix. `prices` holds the current price of each line that changed. */
export type Problem = { message: string; prices?: Record<string, number> };

/** `id` lets us ask later whether this checkout was paid. */
export type Checkout = { id: string; url: string };

export type CheckoutResult = { checkout: Checkout } | { problem: Problem };

const isText = (value: unknown): value is string => typeof value === "string" && value.length <= 200;
const isCount = (value: unknown): value is number => Number.isInteger(value) && Number(value) > 0 && Number(value) < 100;

/** Reads the request body, or returns null when it isn't a bag. */
export function parseLines(body: unknown): OrderLine[] | null {
  const lines = (body as { lines?: unknown } | null)?.lines;
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 20) return null;
  const valid = lines.every(
    (l) =>
      l !== null &&
      typeof l === "object" &&
      [l.id, l.handle, l.fit].every(isText) &&
      [l.waist, l.inseam, l.quantity].every(isCount) &&
      typeof l.price === "number" &&
      (l.tag === undefined || isText(l.tag)),
  );
  return valid ? lines : null;
}

/** Checks each line against what the style offers today, so an old bag can't order a missing size. */
export function findProblem(lines: OrderLine[], products: Product[]): Problem | null {
  for (const line of lines) {
    const product = products.find((p) => p.handle === line.handle);
    if (!product) return { message: "Something in your bag is no longer sold. Remove it to check out." };
    if (!product.available) return soldOut(product.name);

    const { waist, inseam, fit, tagMaxLength } = product.options;
    const tagFits = tagMaxLength
      ? !!line.tag && line.tag.length <= tagMaxLength && /^[\p{L}\p{N} ]+$/u.test(line.tag)
      : !line.tag;
    const fitFits = fit.length ? fit.includes(line.fit) : !line.fit;
    if (!waist.includes(line.waist) || !inseam.includes(line.inseam) || !fitFits || !tagFits) {
      return { message: `${product.name} no longer comes with those options. Remove it and choose again.` };
    }
  }
  return null;
}

/** `inSize` means other sizes of this style may still be there. */
export const soldOut = (name: string, inSize = false): Problem => ({
  message: inSize
    ? `${name} has sold out in that size. Remove it and choose another.`
    : `${name} has sold out. Remove it from your bag to check out.`,
});

/**
 * The choices written on the order. Names and values match the ones the Shopify store has always used,
 * so new orders read the same as old ones.
 */
export function orderDetails(line: OrderLine, product: Product) {
  return [
    { name: "Waist", value: String(line.waist) },
    { name: "Inseam", value: String(line.inseam) },
    ...(product.options.fit.length > 1
      ? [{ name: "Style", value: line.fit.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()) }]
      : []),
    ...(line.tag ? [{ name: "Custom Leather Tag", value: line.tag }] : []),
  ];
}
