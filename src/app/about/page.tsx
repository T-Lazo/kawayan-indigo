import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "About",
  description: "Kawayan Indigo is made by a self-taught Filipino designer in Dublin. Every pair is made to order.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading title="About" />

      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden bg-night-2 md:sticky md:top-[calc(var(--header-h)+32px)] md:self-start">
          <Image
            src="/about.jpg"
            alt="Franz, founder and designer of Kawayan Indigo"
            fill
            preload
            sizes="(min-width: 768px) 42vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="max-w-[60ch]">
          <p className="text-[clamp(1.5rem,3vw,2.125rem)] leading-snug text-bone">
            Franz is a Filipino designer based in Dublin. Self-taught, his work focuses on timeless silhouettes with his
            own personal flair.
          </p>

          <section className="mt-14">
            <h2 className="font-display text-4xl leading-none font-extrabold uppercase">The goal</h2>
            <p className="mt-4 text-lg leading-relaxed text-[#ddd8c8]">
              Build long-term brand loyalty through transparency, hands-on production, and a direct connection between
              the maker and the wearer. Every pair is customised with the customer&apos;s own name stamped on its leather
              tag.
            </p>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-4xl leading-none font-extrabold uppercase">The names</h2>
            <p className="mt-4 text-lg leading-relaxed text-[#ddd8c8]">
              Each style is named after something from the Philippines.
            </p>
            <dl className="mt-6 divide-y divide-rule border-y border-rule">
              {products.map((p) => (
                <div key={p.handle} className="py-5">
                  <dt>
                    <Link
                      href={`/products/${p.handle}`}
                      className="font-display text-3xl leading-none font-extrabold uppercase hover:text-white"
                    >
                      {p.name}
                    </Link>
                    <span className="ml-3 font-label text-sm font-semibold text-thread">{p.meaning.language}</span>
                  </dt>
                  <dd className="mt-2 text-base leading-relaxed text-[#ddd8c8]">{p.meaning.definition}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex h-[54px] items-center border-[1.5px] border-bone bg-bone px-7 text-[15px] font-semibold text-night hover:bg-white"
            >
              Shop the jeans
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-[54px] items-center border-[1.5px] border-bone px-7 text-[15px] font-semibold"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
