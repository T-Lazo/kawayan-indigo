import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

/** Where Stripe sends customers after they pay. Shopify shows its own page instead. */
export default function ThankYouPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading title="Thank you" />
      <p className="mt-10 max-w-[46ch] text-[clamp(1.25rem,2.4vw,1.625rem)] leading-snug text-bone">
        Your order is in. Your jeans take 2–4 weeks to make, then{" "}
        <span className="whitespace-nowrap">1–3 working days</span> to reach you in Ireland.
      </p>
      <Link
        href="/denim-care"
        className="press mt-10 inline-flex h-[54px] items-center border-[1.5px] border-bone px-7 text-[15px] font-semibold hover:bg-bone hover:text-night"
      >
        How to care for raw denim
      </Link>
    </div>
  );
}
