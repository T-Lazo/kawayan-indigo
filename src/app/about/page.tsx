import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { milestones } from "@/lib/milestones";
import { getProducts } from "@/lib/catalogue";
import { photo } from "@/lib/products";

export const metadata: Metadata = {
  title: "About",
  description: "Kawayan Indigo is made by a self-taught Filipino designer in Dublin. Every pair is made to order.",
};

const workroom = photo(
  "workroom.jpg",
  3600,
  2400,
  "Attic workroom with sewing machines, thread on a pegboard and a roll of denim across the table",
);

const workshop = [
  photo("juki.jpg", 2400, 4270, "Juki sewing machine with navy and white thread"),
  photo("sewing.jpg", 2400, 3348, "Someone sewing a panel of denim, wearing cuffed selvedge jeans"),
  photo("selvedge-roll.jpg", 3200, 2134, "Roll of raw indigo denim showing the selvedge edge"),
];

export default async function AboutPage() {
  const products = await getProducts();
  const named = products.filter((p) => p.meaning?.definition ?? p.meaning?.gloss);

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-20 md:px-12 md:pt-16 md:pb-28">
        <PageHeading title="About" />

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden bg-night-2 md:sticky md:top-[calc(var(--header-h)+32px)] md:self-start">
            <Image
              src="/about.jpg"
              alt="Franz, founder and designer of Kawayan Indigo"
              fill
              preload
              quality={90}
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="max-w-[60ch]">
            <p className="text-[clamp(1.5rem,3vw,2.125rem)] leading-snug text-bone">
              Franz is a Filipino designer based in Dublin. Self-taught, his work focuses on timeless silhouettes with
              his own personal flair.
            </p>

            <section className="mt-14">
              <h2 className="font-display text-4xl leading-none font-extrabold uppercase">The goal</h2>
              <p className="mt-4 text-lg leading-relaxed text-[#ddd8c8]">
                Build long-term brand loyalty through transparency, hands-on production, and a direct connection between
                the maker and the wearer. Every pair is customised with the customer&apos;s own name stamped on its
                leather tag.
              </p>
            </section>

            <section className="mt-14">
              <h2 className="font-display text-4xl leading-none font-extrabold uppercase">The names</h2>
              <p className="mt-4 text-lg leading-relaxed text-[#ddd8c8]">
                Each style is named after something from the Philippines.
              </p>
              <dl className="mt-6 divide-y divide-rule border-y border-rule">
                {named.map((p) => (
                  <div key={p.handle} className="py-5">
                    <dt>
                      <Link
                        href={`/products/${p.handle}`}
                        className="font-display text-3xl leading-none font-extrabold uppercase hover:text-white"
                      >
                        {p.name}
                      </Link>
                      {p.meaning?.language && (
                        <span className="ml-3 font-label text-sm font-semibold text-thread">{p.meaning.language}</span>
                      )}
                    </dt>
                    <dd className="mt-2 text-base leading-relaxed text-[#ddd8c8]">
                      {p.meaning?.definition ?? p.meaning?.gloss}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </div>

      <section aria-labelledby="workshop-title" className="bg-bone-2 py-16 text-night md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-12">
          <div className="grid items-end gap-6 md:grid-cols-2 md:gap-12">
            <h2
              id="workshop-title"
              className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black uppercase"
            >
              The workshop
            </h2>
            <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft">
              Kawayan Indigo is a one-person operation. Each pair is made carefully from start to finish.
            </p>
          </div>

          <div className="relative mt-8 aspect-[3/2] overflow-hidden bg-night/10 md:mt-12 md:aspect-video">
            <Image
              src={workroom.src}
              alt={workroom.alt}
              fill
              quality={90}
              sizes="(min-width: 1440px) 1344px, 100vw"
              className="object-cover object-[50%_85%]"
            />
          </div>

          {/* Each photo grows by its own shape, so a row shares one height and nothing is cropped. */}
          <div className="mt-2 flex flex-wrap gap-2 md:mt-3 md:flex-nowrap md:gap-3">
            {workshop.map((img) => {
              const ratio = img.width / img.height;
              const wide = ratio > 1;
              return (
                <div
                  key={img.src}
                  className={`relative overflow-hidden bg-night/10 ${wide ? "basis-full md:basis-0" : "basis-0"}`}
                  style={{ flexGrow: ratio, aspectRatio: `${img.width} / ${img.height}` }}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    quality={90}
                    sizes={wide ? "(min-width: 768px) 54vw, 100vw" : "(min-width: 768px) 26vw, 56vw"}
                    className="object-cover"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="story-title" className="py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-12">
          <h2 id="story-title" className="font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black text-balance uppercase">
            The story so far
          </h2>
          <ol className="mt-8 divide-y divide-rule border-y border-rule md:mt-12">
            {milestones.map((m) => (
              <li
                key={m.href}
                className="grid gap-2 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,4fr)_minmax(0,6fr)] md:items-baseline md:gap-8 md:py-7"
              >
                <p className="font-label text-[15px] font-semibold text-thread">{m.date}</p>
                <h3 className="font-display text-3xl leading-none font-extrabold uppercase">{m.title}</h3>
                <div className="max-w-[60ch] text-base leading-relaxed text-[#ddd8c8]">
                  <p>{m.text}</p>
                  <a
                    href={m.href}
                    className="mt-2 inline-block font-label text-[15px] font-semibold text-bone underline decoration-rule underline-offset-4 hover:decoration-bone"
                  >
                    See the post<span className="sr-only">: {m.title}</span>
                  </a>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="press inline-flex h-[54px] items-center border-[1.5px] border-bone bg-bone px-7 text-[15px] font-semibold text-night hover:bg-white"
            >
              Shop the jeans
            </Link>
            <Link
              href="/contact"
              className="press inline-flex h-[54px] items-center border-[1.5px] border-bone px-7 text-[15px] font-semibold"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
