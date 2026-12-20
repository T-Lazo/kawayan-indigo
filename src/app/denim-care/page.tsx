import type { Metadata } from "next";
import Image from "next/image";
import { PageHeading } from "@/components/page-heading";
import { photo } from "@/lib/products";

export const metadata: Metadata = {
  title: "Denim care",
  description: "How to wash, dry and store raw selvedge denim so it lasts and wears in well.",
};

const steps = [
  {
    title: "Wash less, wear more",
    body: "The golden rule of denim care is to wash as infrequently as possible. Spot clean when needed and air out between wears to maintain the fabric's integrity and colour.",
  },
  {
    title: "Cold water only",
    body: "Always use cold water to preserve the dye and prevent shrinkage. Turn jeans inside out before washing.",
  },
  {
    title: "Air dry naturally",
    body: "Skip the dryer and hang your denim to dry naturally. This prevents shrinkage and maintains the shape and fit of your jeans.",
  },
];

const tips = [
  "Store denim folded or hung to prevent creasing.",
  "Use a mild detergent without bleach or fabric softener.",
  "Repair small tears immediately to prevent further damage.",
  "Avoid direct sunlight when drying to prevent fading.",
  "Freeze jeans overnight to eliminate odours naturally.",
];

const insideOut = photo("DSCF4013.jpg", 2080, 3120, "Binakol turned inside out, showing the woven pocket bags and selvedge seams");

export default function DenimCarePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading eyebrow="Care guide" title="Denim care" />

      <p className="mt-8 max-w-[52ch] text-[clamp(1.25rem,2.4vw,1.625rem)] leading-snug text-bone">
        Proper care extends the life of your denim and keeps it looking its best. Expect raw denim to shrink 1–3% on
        its first wash.
      </p>

      <ol className="mt-12 grid gap-px border border-rule bg-rule md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="bg-night p-6 md:p-8">
            <span aria-hidden className="font-display text-6xl leading-none font-black text-thread">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-5 font-display text-3xl leading-none font-extrabold uppercase">{step.title}</h2>
            <p className="mt-3 text-base leading-relaxed text-[#ddd8c8]">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start md:gap-16">
        <section>
          <h2 className="font-display text-4xl leading-none font-extrabold uppercase md:text-5xl">Quick tips</h2>
          <ul className="mt-6 divide-y divide-rule border-y border-rule">
            {tips.map((tip) => (
              <li key={tip} className="flex gap-4 py-4 text-lg leading-snug">
                <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-thread" />
                {tip}
              </li>
            ))}
          </ul>
        </section>
        <figure>
          <div className="relative aspect-[4/5] overflow-hidden bg-night-2">
            <Image
              src={insideOut.src}
              alt={insideOut.alt}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 font-label text-sm text-muted">
            Binakol inside out: the woven pocket bags and selvedge seams.
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
