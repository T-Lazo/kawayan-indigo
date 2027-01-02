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
import { getTexts } from "@/lib/texts";

const carePhotos = [
  photo("denim-manual.jpg", 2080, 1387, "The Denim Manual, a book bound in denim, lying on raw denim"),
  {
    ...photo("DSCF4012.jpg", 2080, 3120, "Open button fly showing the woven binakol pocket bags"),
    position: "50% 22%",
  },
];

export default async function Home() {
  const [products, texts] = await Promise.all([getProducts(), getTexts()]);
  const { headline, intro, introExtra, banner, titles, lookbook, steps } = texts;
  const newest = products.slice(0, 4);
  // The usual headline runs edge to edge on one line. A longer one wraps.
  const oneLine = headline.join(" ").length <= 21;
  const bannerItems = [
    ...banner,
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
                <h1
                  className={`font-display text-[20cqw] leading-[0.88] font-black uppercase md:text-[10.1cqw] ${oneLine ? "md:whitespace-nowrap" : ""}`}
                >
                  {headline[0]} <br className="md:hidden" />
                  {headline[1]}
                </h1>
              </div>
              <div className="mt-3 grid gap-4 md:mt-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:border-t md:border-bone/30 md:pt-6">
                <p className="min-w-0 text-[17px] leading-relaxed md:text-lg">
                  <span className="md:block">{intro} </span>
                  <span className="hidden md:block">{introExtra}</span>
                </p>
                <div className="grid gap-3 md:flex">
                  <Link
                    href="/shop"
                    className="press inline-flex h-[54px] items-center justify-center border-[1.5px] border-thread bg-thread px-8 text-[15px] font-semibold text-night hover:border-thread-light hover:bg-thread-light"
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
        <Lookbook title={titles.lookbook} photos={lookbook} />

        <ProductRow products={newest} />

        <section data-seam="how" className="bg-denim py-12 md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 md:px-12">
            <h2 className="section-title font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black text-balance wrap-break-word uppercase">
              {titles.how}
            </h2>
            <ol data-seam="steps" className="mt-7 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-6">
              {steps.map((step, i) => (
                <li key={i} className="grid min-w-0 grid-cols-[96px_1fr] items-center gap-x-4 md:block">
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
                  <h3 className="min-w-0 self-end font-display text-2xl leading-none font-extrabold uppercase md:mt-2 md:text-[28px] md:leading-none">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-[34ch] min-w-0 self-start text-base leading-snug md:mt-2 md:text-[17px] md:leading-relaxed">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Moments title={titles.show} />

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
              <h2 className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black wrap-break-word uppercase">
                {titles.care}
              </h2>
              <ol className="mt-8 divide-y divide-night/20 border-y border-night/20 md:mt-10">
                {careSteps.map((step, i) => (
                  <li key={i} className="flex items-baseline gap-5 py-4 md:py-5">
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
