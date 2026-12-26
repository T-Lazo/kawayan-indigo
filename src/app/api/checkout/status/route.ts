import { provider } from "@/lib/checkout/config";
import { isShopifyCheckoutPaid } from "@/lib/checkout/shopify";
import { isStripeCheckoutPaid } from "@/lib/checkout/stripe";

/** Says whether a checkout was paid, so the bag can be emptied when the customer comes back. */
export async function POST(request: Request) {
  const id = (await request.json().catch(() => null))?.id;
  if (!provider || typeof id !== "string" || id.length > 300) return Response.json({ paid: false }, { status: 400 });
  try {
    const paid = provider === "shopify" ? await isShopifyCheckoutPaid(id) : await isStripeCheckoutPaid(id);
    return Response.json({ paid });
  } catch (error) {
    console.error("Couldn't look up a checkout", error);
    return Response.json({ paid: false }, { status: 502 });
  }
}
