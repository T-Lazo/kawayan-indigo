import { cookies } from "next/headers";
import { getProducts } from "@/lib/catalogue";
import { provider } from "@/lib/checkout/config";
import { findProblem, parseLines } from "@/lib/checkout/order";
import { createShopifyCheckout } from "@/lib/checkout/shopify";
import { createStripeCheckout } from "@/lib/checkout/stripe";

/** Turns the bag into a payment page. A 409 means the customer has something to fix first. */
export async function POST(request: Request) {
  if (!provider) return Response.json({ message: "Checkout isn't open yet." }, { status: 503 });

  const lines = parseLines(await request.json().catch(() => null));
  if (!lines) {
    return Response.json({ message: "Your bag couldn't be read. Empty it and add your jeans again." }, { status: 400 });
  }

  try {
    const products = await getProducts();
    const problem = findProblem(lines, products);
    if (problem) return Response.json(problem, { status: 409 });

    const order = lines.map((line) => ({ line, product: products.find((p) => p.handle === line.handle)! }));
    const { origin, host } = new URL(request.url);
    const result =
      provider === "shopify"
        ? await createShopifyCheckout(order, {
            buyerIp:
              request.headers.get("x-nf-client-connection-ip") ??
              request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
              null,
            host: request.headers.get("host") ?? host,
            discount: (await cookies()).get("discount")?.value,
          })
        : await createStripeCheckout(order, origin);

    return "problem" in result
      ? Response.json(result.problem, { status: 409 })
      : Response.json(result.checkout);
  } catch (error) {
    console.error("Checkout failed", error);
    return Response.json(
      { message: "Checkout isn't responding. Your bag is saved, so please try again in a few minutes." },
      { status: 502 },
    );
  }
}
