import Image from "next/image";
import Link from "next/link";
import { HeroPhoto } from "@/components/hero-photo";
import { Lookbook } from "@/components/lookbook";
import { Marquee } from "@/components/marquee";
import { Moments } from "@/components/moments";
import { ProductRow } from "@/components/product/product-row";
import { Seam } from "@/components/seam";
import { careSteps } from "@/lib/care";
import { getProducts } from "@/lib/catalogue";
import { formatPrice, photo, photoStyle } from "@/lib/products";

const lookbook = [
  photo("DSCF3152.jpg", 2080, 3698, "Kawayan Indigo jeans on the street"),
  photo("DSCF2932.jpg", 2080, 2600, "Two models in wide-leg jeans leaning against a dark wall"),
  photo("DSCF2506.jpg", 2080, 3698, "Wide-leg jeans worn outside a shopfront"),
  photo("DSCF2915-1.jpg", 2080, 3697, "Haligi-01 from the back and the front"),
  photo("street-sitting.jpg", 1600, 900, "Close-up of wide-leg jeans on two people sitting on a stone wall"),
  photo("DSCF2657-1.jpg", 2080, 3698, "Two people in wide-leg jeans walking past a brick building"),
  photo("DSCF2926.jpg", 2080, 3697, "Haligi-01 worn by two models against a dark wall"),
];

const steps = [
  {
    photo: photo("DSCF4011.jpg", 2080, 3120, "Leather patch debossed with the carabao logo"),
    title: "Your measurements",
    text: "Waist, inseam and fit, picked on the product page when you order.",
  },
  {
    photo: photo("DSCF4009.jpg", 2080, 3120, "Coin pocket with copper rivets and gold stitching"),
    title: "Copper and thread",
    text: "Copper rivets and gold contrast stitching on raw selvedge denim.",
  },
  {
    photo: photo("DSCF4013.jpg", 2080, 3120, "Binakol inside out: woven pocket bags and selvedge seams"),
    title: "Sewn for you",
    text: "Your pair takes 2–4 weeks to make, then 1–3 working days to reach you in Ireland.",
  },
];

const carePhotos = [
  photo("denim-manual.jpg", 2080, 1387, "The Denim Manual, a book bound in denim, lying on raw denim"),
  {
    ...photo("DSCF4012.jpg", 2080, 3120, "Open button fly showing the woven binakol pocket bags"),
    position: "50% 22%",
  },
];

export default async function Home() {
  const products = await getProducts();
  const newest = products.slice(0, 4);
  const bannerItems = [
    "All jeans are made to order",
    "2–4 weeks to make",
    "1–3 working days to deliver in Ireland",
    "Shown at Common Thread, Dublin Independent Fashion Week 2026",
    "Three looks at IMMA, autumn 2025",
    "Sold-out show, Dublin Independent Fashion Week 2025",
    ...newest.map((p) => `${[p.name, p.weight].filter(Boolean).join(" ")} · ${p.available ? formatPrice(p.price) : "sold out"}`),
  ];

  return (
    <>
      {/*
        The hero and the banner below it fill the first screen together. Pulled up under the sticky
        header, which is transparent at the top of this page.
      */}
      <div className="-mt-(--header-h) flex min-h-svh flex-col">
        <section className="hero relative flex-1 overflow-hidden md:min-h-[600px]">
          <HeroPhoto />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(rgb(10_9_10/.65)_0px,rgb(10_9_10/.55)_72px,rgb(10_9_10/.1)_180px)]"
          />
          {/* The shade is sized by the copy, so the text stays readable however tall it wraps. */}
          <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(rgb(10_9_10/0)_0px,rgb(10_9_10/.8)_120px,rgb(10_9_10/.88)_100%)] pt-14 md:pt-32">
            <div className="mx-auto max-w-[1440px] px-5 pb-5 md:px-12 md:pb-10">
              {/* Sized from the row's own width, so the headline always runs edge to edge. */}
              <div className="@container">
                <h1 className="font-display text-[20cqw] leading-[0.88] font-black uppercase md:text-[10.1cqw] md:whitespace-nowrap">
                  Denim made <br className="md:hidden" />
                  to measure
                </h1>
              </div>
              <div className="mt-3 grid gap-4 md:mt-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:border-t md:border-bone/30 md:pt-6">
                <p className="text-[17px] leading-relaxed md:text-lg">
                  <span className="md:block">Raw selvedge denim, sewn to your size. </span>
                  <span className="hidden md:block">Every pair is named after something from the Philippines.</span>
                </p>
                <div className="grid gap-3 md:flex">
                  <Link
                    href="/shop"
                    className="press inline-flex h-[54px] items-center justify-center border-[1.5px] border-bone bg-bone px-8 text-[15px] font-semibold text-night hover:bg-white"
                  >
                    Shop
                  </Link>
                  <Link
                    href="#lookbook"
                    className="press hidden h-[54px] items-center justify-center border-[1.5px] border-bone bg-night/35 px-8 text-[15px] font-semibold hover:bg-bone hover:text-night md:inline-flex"
                  >
                    Lookbook
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Marquee items={bannerItems} />
      </div>

      <div className="relative">
        <Seam />
        <Lookbook photos={lookbook} />

        <ProductRow products={newest} />

        <section data-seam="how" className="bg-bone-2 py-12 text-night md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 md:px-12">
            <h2 className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black text-balance uppercase">
              How it&apos;s done
            </h2>
            <ol data-seam="steps" className="mt-7 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-6">
              {steps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[96px_1fr] items-center gap-x-4 md:block">
                  <div className="relative row-span-2 aspect-square overflow-hidden md:aspect-[4/5]">
                    <Image
                      src={step.photo.src}
                      alt={step.photo.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 96px"
                      className="object-cover"
                    />
                  </div>
                  <span aria-hidden className="mt-5 hidden font-display text-[44px] leading-none font-black md:block">
                    0{i + 1}
                  </span>
                  <h3 className="self-end font-display text-2xl leading-none font-extrabold uppercase md:mt-2 md:text-[28px] md:leading-none">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-[34ch] self-start text-base leading-snug text-ink-soft md:mt-2 md:text-[17px] md:leading-relaxed">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Moments />

        <section data-seam="care" className="bg-bone-2 text-night">
          <div className="mx-auto grid max-w-[1440px] md:grid-cols-2">
            <div data-seam="care-photos" className="grid gap-2 md:min-h-[720px] md:grid-rows-2 md:gap-3">
              {carePhotos.map((img, i) => (
                <div
                  key={img.src}
                  className={`relative aspect-[3/2] overflow-hidden md:aspect-auto ${i === 0 ? "rounded-br-curve" : "hidden rounded-tl-curve md:block"}`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    style={photoStyle(img)}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="sun-room flex flex-col justify-center px-5 py-12 md:px-12 md:py-24">
              <h2 className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black uppercase">
                Denim care
              </h2>
              <ol className="mt-8 divide-y divide-night/20 border-y border-night/20 md:mt-10">
                {careSteps.map((step, i) => (
                  <li key={step.title} className="flex items-baseline gap-5 py-4 md:py-5">
                    <span aria-hidden className="w-6 font-display text-3xl leading-none font-black">
                      {i + 1}
                    </span>
                    <h3 className="font-display text-3xl leading-none font-extrabold uppercase">{step.title}</h3>
                  </li>
                ))}
              </ol>
              <Link
                href="/denim-care"
                className="press mt-8 inline-flex h-[54px] items-center self-start bg-night px-7 text-[15px] font-semibold text-bone hover:bg-black focus-visible:outline-night md:mt-10"
              >
                Read the care guide
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
