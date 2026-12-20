import Image from "next/image";
import Link from "next/link";
import { photo } from "@/lib/products";

const hero = photo("DSCF2158.jpg", 3120, 2080, "Stacked pairs of raw selvedge jeans showing gold pocket stitching");

export default function Home() {
  return (
    <>
      {/* Pulled up under the sticky header, which is transparent at the top of this page. */}
      <section className="relative -mt-(--header-h) h-[max(620px,min(880px,100svh))] overflow-hidden">
        <Image
          src={hero.src}
          alt={hero.alt}
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[50%_40%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(rgb(10_9_10/.55)_0%,rgb(10_9_10/.1)_14%,rgb(10_9_10/.1)_26%,rgb(10_9_10/.64)_48%,rgb(10_9_10/.88)_100%)] md:bg-[linear-gradient(rgb(10_9_10/.55)_0%,rgb(10_9_10/.1)_14%,rgb(10_9_10/.1)_40%,rgb(10_9_10/.55)_66%,rgb(10_9_10/.82)_100%)]"
        />
        <div className="absolute inset-x-0 bottom-0 mx-auto grid max-w-[1440px] items-end gap-7 px-5 pb-10 md:grid-cols-[1.5fr_1fr] md:gap-12 md:px-12 md:pb-14">
          <div>
            <p className="mb-4 font-label text-sm font-medium text-thread md:mb-5">
              Common Thread runway · Dublin Independent Fashion Week 2026
            </p>
            <h1 className="font-display text-[clamp(64px,9vw,128px)] leading-[0.88] font-black uppercase">
              Denim made
              <br />
              to measure.
            </h1>
          </div>
          <div>
            <p className="max-w-[36ch] text-lg leading-relaxed md:text-xl">
              Raw selvedge denim, made to order in your size. Every pair is named after something from the
              Philippines.
            </p>
            <div className="mt-6 flex gap-3 md:mt-7">
              <Link
                href="/shop"
                className="inline-flex h-[54px] items-center border-[1.5px] border-bone bg-bone px-7 text-[15px] font-semibold text-night hover:bg-white"
              >
                Shop
              </Link>
              <Link
                href="#lookbook"
                className="inline-flex h-[54px] items-center border-[1.5px] border-bone bg-night/35 px-7 text-[15px] font-semibold"
              >
                Lookbook
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
