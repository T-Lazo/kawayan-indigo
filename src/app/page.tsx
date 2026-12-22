import Image from "next/image";
import Link from "next/link";
import { formatPrice, getProduct, photo, photoStyle } from "@/lib/products";

const hero = photo("DSCF2158.jpg", 3120, 2080, "Stacked pairs of raw selvedge jeans showing gold pocket stitching");

const lookbook = [
  photo("DSCF3152.jpg", 2621, 4660, "Kawayan Indigo jeans on the street"),
  photo("DSCF2506.jpg", 3081, 5477, "Binakol worn outside a shopfront"),
  photo("DSCF2657-1_0242be4b-e1ef-4107-a771-f388d7b82167.jpg", 3375, 6000, "Two people walking past a brick building in Binakol"),
  photo("DSCF2926.jpg", 3506, 6232, "Haligi-01 worn by two models against a dark wall"),
];

export default function Home() {
  const binakol = getProduct("binakol");
  const haligi = getProduct("haligi-01");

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
          className="absolute inset-0 bg-[linear-gradient(rgb(10_9_10/.55)_0%,rgb(10_9_10/.1)_14%)]"
        />
        {/* The shade is sized by the copy, so the text stays readable however tall it wraps. */}
        <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(rgb(10_9_10/0)_0px,rgb(10_9_10/.8)_120px,rgb(10_9_10/.88)_100%)] pt-32">
          <div className="mx-auto grid max-w-[1440px] items-end gap-7 px-5 pb-10 md:grid-cols-[1.5fr_1fr] md:gap-12 md:px-12 md:pb-14">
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
        </div>
      </section>

      <div className="flex gap-12 overflow-hidden border-y border-rule px-5 py-[18px] font-label text-[15px] font-semibold whitespace-nowrap text-muted md:px-9">
        {binakol && (
          <span>
            <b className="font-semibold text-bone">{binakol.name}</b> {binakol.weight} · {formatPrice(binakol.price)}
          </span>
        )}
        {haligi && (
          <span>
            <b className="font-semibold text-bone">{haligi.name}</b> {haligi.available ? formatPrice(haligi.price) : "sold out"}
          </span>
        )}
        <span>Made to order</span>
        <span>Based in Ireland</span>
        <span>Custom leather tag</span>
      </div>

      <section id="lookbook" className="scroll-mt-(--header-h) pt-16 md:pt-24">
        <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-6 px-5 md:px-12">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold uppercase md:text-7xl">Lookbook</h2>
          <p className="hidden font-label text-[15px] text-muted md:block">From the street shoots</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-1 md:mt-10 md:grid-cols-4">
          {lookbook.map((img) => (
            <div key={img.src} className="relative aspect-[3/5] overflow-hidden">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                style={photoStyle(img)}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
