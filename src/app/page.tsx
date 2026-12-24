import Image from "next/image";
import Link from "next/link";
import { Lookbook } from "@/components/lookbook";
import { Marquee } from "@/components/marquee";
import { Newsletter } from "@/components/newsletter";
import { careSteps } from "@/lib/care";
import { formatPrice, photo, photoStyle, products } from "@/lib/products";

const hero = photo("hero-denim.jpg", 3840, 2560, "Stacked pairs of raw selvedge jeans showing gold pocket stitching");

const lookbook = [
  photo("DSCF3152.jpg", 2080, 3698, "Kawayan Indigo jeans on the street"),
  photo("DSCF2932.jpg", 2080, 2600, "Two models in wide-leg jeans leaning against a dark wall"),
  photo("DSCF2506.jpg", 2080, 3698, "Binakol worn outside a shopfront"),
  photo("DSCF2915-1.jpg", 2080, 3697, "Haligi-01 from the back and the front"),
  photo("street-sitting.jpg", 1600, 900, "Close-up of wide-leg jeans on two people sitting on a stone wall"),
  photo("DSCF2657-1.jpg", 2080, 3698, "Two people walking past a brick building in Binakol"),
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

export default function Home() {
  const bannerItems = [
    "All jeans are made to order",
    "2–4 weeks to make",
    "1–3 working days to deliver in Ireland",
    "Shown at Common Thread, Dublin Independent Fashion Week 2026",
    ...products.map((p) => `${p.name} ${p.weight} · ${p.available ? formatPrice(p.price) : "sold out"}`),
  ];

  return (
    <>
      {/*
        The hero and the banner below it fill the first screen together. Pulled up under the sticky
        header, which is transparent at the top of this page.
      */}
      <div className="-mt-(--header-h) flex min-h-svh flex-col">
        <section className="relative min-h-[600px] flex-1 overflow-hidden">
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            preload
            fetchPriority="high"
            quality={90}
            sizes="100vw"
            className="object-cover object-[50%_40%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(rgb(10_9_10/.65)_0px,rgb(10_9_10/.55)_72px,rgb(10_9_10/.1)_180px)]"
          />
          {/* The shade is sized by the copy, so the text stays readable however tall it wraps. */}
          <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(rgb(10_9_10/0)_0px,rgb(10_9_10/.8)_120px,rgb(10_9_10/.88)_100%)] pt-32">
            <div className="mx-auto max-w-[1440px] px-5 pb-8 md:px-12 md:pb-10">
              {/* Sized from the row's own width, so the headline always runs edge to edge. */}
              <div className="@container">
                <h1 className="font-display text-[20cqw] leading-[0.88] font-black uppercase md:text-[10.1cqw] md:whitespace-nowrap">
                  Denim made <br className="md:hidden" />
                  to measure.
                </h1>
              </div>
              <div className="mt-6 grid gap-6 border-t border-bone/30 pt-6 md:mt-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
                <p className="text-[17px] leading-relaxed md:text-lg">
                  <span className="md:block">Raw selvedge denim, made to order in your size. </span>
                  <span className="md:block">Every pair is named after something from the Philippines.</span>
                </p>
                <div className="grid grid-cols-2 gap-3 md:flex">
                  <Link
                    href="/shop"
                    className="inline-flex h-[54px] items-center justify-center border-[1.5px] border-bone bg-bone px-8 text-[15px] font-semibold text-night hover:bg-white"
                  >
                    Shop
                  </Link>
                  <Link
                    href="#lookbook"
                    className="inline-flex h-[54px] items-center justify-center border-[1.5px] border-bone bg-night/35 px-8 text-[15px] font-semibold hover:bg-bone hover:text-night"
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

      <section className="bg-bone-2 py-16 text-night md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-12">
          <h2 className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black text-balance uppercase">
            Made after you order.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft md:mt-5 md:text-xl">
            Each piece is cut and sewn once you&apos;ve chosen your size and fit.
          </p>
          <ol className="mt-10 grid gap-10 md:mt-12 md:grid-cols-3 md:gap-6">
            {steps.map((step, i) => (
              <li key={step.title}>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={step.photo.src}
                    alt={step.photo.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <span aria-hidden className="mt-5 block font-display text-[44px] leading-none font-black">
                  0{i + 1}
                </span>
                <h3 className="mt-2 font-display text-[28px] leading-none font-extrabold uppercase">{step.title}</h3>
                <p className="mt-2 max-w-[34ch] text-[17px] leading-relaxed text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Lookbook photos={lookbook} />

      <section className="mt-16 bg-bone-2 text-night md:mt-24">
        <div className="mx-auto grid max-w-[1440px] md:grid-cols-2">
          <div className="grid gap-2 md:min-h-[720px] md:grid-rows-2 md:gap-3">
            {carePhotos.map((img) => (
              <div key={img.src} className="relative aspect-[3/2] overflow-hidden md:aspect-auto">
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
          <div className="flex flex-col justify-center px-5 py-16 md:px-12 md:py-24">
            <h2 className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black uppercase">Denim care</h2>
            <ol className="mt-8 divide-y divide-night/20 border-y border-night/20 md:mt-10">
              {careSteps.map((step, i) => (
                <li key={step.title} className="flex items-baseline gap-5 py-5">
                  <span aria-hidden className="w-6 font-display text-3xl leading-none font-black">
                    {i + 1}
                  </span>
                  <h3 className="font-display text-3xl leading-none font-extrabold uppercase">{step.title}</h3>
                </li>
              ))}
            </ol>
            <Link
              href="/denim-care"
              className="mt-8 inline-flex h-[54px] items-center self-start bg-night px-7 text-[15px] font-semibold text-bone hover:bg-black focus-visible:outline-night md:mt-10"
            >
              Read the care guide
            </Link>
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
