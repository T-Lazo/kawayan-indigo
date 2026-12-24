import Image from "next/image";
import Link from "next/link";
import { careSteps } from "@/lib/care";
import { formatPrice, getProduct, photo, photoStyle } from "@/lib/products";

const hero = photo("DSCF2158.jpg", 3120, 2080, "Stacked pairs of raw selvedge jeans showing gold pocket stitching");

const lookbook = [
  photo("DSCF3152.jpg", 2080, 3698, "Kawayan Indigo jeans on the street"),
  photo("DSCF2506.jpg", 2080, 3698, "Binakol worn outside a shopfront"),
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

const carePhoto = photo("DSCF4012.jpg", 2080, 3120, "Open button fly showing the woven binakol pocket bags");

export default function Home() {
  const binakol = getProduct("binakol");
  const haligi = getProduct("haligi-01");

  return (
    <>
      {/*
        The hero and the strip below it fill the first screen together. Pulled up under the sticky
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
            sizes="100vw"
            className="object-cover object-[50%_40%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(rgb(10_9_10/.65)_0px,rgb(10_9_10/.55)_72px,rgb(10_9_10/.1)_180px)]"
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
      </div>

      <section className="bg-bone-2 py-16 text-night md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-12">
          <div className="grid items-end gap-6 md:grid-cols-2 md:gap-12">
            <h2 className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black uppercase">
              Made after
              <br />
              you order.
            </h2>
            <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft">
              Each piece is cut and sewn once you&apos;ve chosen your size and fit.
            </p>
          </div>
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

      <section className="mt-16 bg-bone-2 text-night md:mt-24">
        <div className="mx-auto grid max-w-[1440px] md:grid-cols-2">
          <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[680px]">
            <Image
              src={carePhoto.src}
              alt={carePhoto.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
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
    </>
  );
}
