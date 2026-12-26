/**
 * `CHECKOUT_PROVIDER` decides where the bag checks out. While it is empty, checkout stays closed and
 * nothing else on the site changes.
 */
const required = {
  shopify: "SHOPIFY_STORE_DOMAIN",
  stripe: "STRIPE_SECRET_KEY",
} as const;

export type Provider = keyof typeof required;

function readProvider(): Provider | null {
  const value = process.env.CHECKOUT_PROVIDER;
  if (!value) return null;
  if (value !== "shopify" && value !== "stripe") {
    throw new Error(`CHECKOUT_PROVIDER must be "shopify", "stripe" or empty, not "${value}".`);
  }
  if (!process.env[required[value]]) {
    throw new Error(`CHECKOUT_PROVIDER is "${value}", so ${required[value]} must be set too.`);
  }
  return value;
}

export const provider = readProvider();
