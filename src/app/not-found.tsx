import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for any address that doesn't exist, such as an old link or a mistyped product. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading title="Page not found" />
      <p className="mt-10 max-w-[46ch] text-[clamp(1.25rem,2.4vw,1.625rem)] leading-snug text-bone">
        This page has moved, or it was never here. The jeans are still in the shop.
      </p>
      <Link
        href="/shop"
        className="press mt-10 inline-flex h-[54px] items-center border-[1.5px] border-thread bg-thread px-7 text-[15px] font-semibold text-night hover:border-thread-light hover:bg-thread-light"
      >
        Shop the jeans
      </Link>
    </div>
  );
}
