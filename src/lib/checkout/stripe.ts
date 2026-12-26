import Stripe from "stripe";
import { type CheckoutResult, orderDetails, type OrderLine } from "@/lib/checkout/order";
import { formatPrice, type Product } from "@/lib/products";

const client = () => new Stripe(process.env.STRIPE_SECRET_KEY!, { timeout: 8000, maxNetworkRetries: 1 });

/**
 * Opens a Stripe payment page for the bag. Stripe holds no stock, so price and stock come from
 * `products.ts`. The delivery charge is a shipping rate made in the Stripe dashboard.
 */
export async function createStripeCheckout(
  order: { line: OrderLine; product: Product }[],
  origin: string,
): Promise<CheckoutResult> {
  const changed = order.filter(({ line, product }) => line.price !== product.price);
  if (changed.length) {
    const [{ product }] = changed;
    return {
      problem: {
        message: `${product.name} is now ${formatPrice(product.price)}. Check your bag, then check out again.`,
        prices: Object.fromEntries(changed.map((c) => [c.line.id, c.product.price])),
      },
    };
  }

  const rows = order.map(({ line, product }) => ({
    line,
    product,
    details: orderDetails(line, product)
      .map((d) => `${d.name}: ${d.value}`)
      .join(", "),
  }));
  const shippingRate = process.env.STRIPE_SHIPPING_RATE;

  const session = await client().checkout.sessions.create({
    mode: "payment",
    line_items: rows.map(({ line, product, details }) => ({
      quantity: line.quantity,
      price_data: {
        currency: "eur",
        unit_amount: Math.round(product.price * 100),
        product_data: { name: product.name, description: details },
      },
    })),
    shipping_address_collection: { allowed_countries: ["IE"] },
    ...(shippingRate && { shipping_options: [{ shipping_rate: shippingRate }] }),
    // Repeated on the payment itself, so the choices show beside it in the dashboard.
    payment_intent_data: {
      metadata: Object.fromEntries(
        rows.map(({ line, product, details }, i) => [`Item ${i + 1}`, `${line.quantity} × ${product.name}. ${details}`]),
      ),
    },
    success_url: `${origin}/thank-you`,
    cancel_url: `${origin}/shop`,
  });
  if (!session.url) throw new Error("Stripe returned no payment page");
  return { checkout: { id: session.id, url: session.url } };
}

export async function isStripeCheckoutPaid(id: string) {
  const session = await client().checkout.sessions.retrieve(id);
  return session.status === "complete";
}
