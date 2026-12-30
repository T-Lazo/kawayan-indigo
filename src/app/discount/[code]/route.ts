import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Discount links from emails, such as /discount/SUMMER?redirect=/shop. The code is kept for 30 days and
 * goes to Shopify with the bag.
 */
export async function GET(request: Request, { params }: RouteContext<"/discount/[code]">) {
  const { code } = await params;
  (await cookies()).set("discount", code, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  // Only plain paths on this site, so a link can't pass people on to another one.
  const page = new URL(request.url).searchParams.get("redirect") ?? "";
  redirect(/^\/(?!\/)[\w\-./?=&%+]*$/.test(page) ? page : "/");
}
