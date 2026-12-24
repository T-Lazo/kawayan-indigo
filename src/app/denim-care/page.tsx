import type { Metadata } from "next";
import Image from "next/image";
import { PageHeading } from "@/components/page-heading";
import { careSteps, careTips } from "@/lib/care";
import { photo } from "@/lib/products";

export const metadata: Metadata = {
  title: "Denim care",
  description: "How to wash, dry and store raw selvedge denim so it lasts and wears in well.",
};

const insideOut = photo("DSCF4013.jpg", 2080, 3120, "Binakol turned inside out, showing the woven pocket bags and selvedge seams");

export default function DenimCarePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading eyebrow="Care guide" title="Denim care" />

      <p className="mt-8 max-w-[52ch] text-[clamp(1.25rem,2.4vw,1.625rem)] leading-snug text-bone">
        Proper care extends the life of your denim and keeps it looking its best. Expect Binakol to shrink 1–3%
        on its first wash, and Haligi-01 1–5%.
      </p>

      <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-16">
        <figure className="md:sticky md:top-[calc(var(--header-h)+32px)] md:self-start">
          <div className="relative aspect-[4/5] overflow-hidden bg-night-2">
            <Image
              src={insideOut.src}
              alt={insideOut.alt}
              fill
              preload
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 font-label text-sm text-muted">
            Binakol inside out: the woven pocket bags and selvedge seams.
          </figcaption>
        </figure>

        <div>
          <ol className="divide-y divide-rule border-y border-rule">
            {careSteps.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[3.5rem_1fr] gap-x-4 py-8 md:grid-cols-[5rem_1fr]">
                <span aria-hidden className="font-display text-5xl leading-none font-black text-thread md:text-6xl">
                  {i + 1}
                </span>
                <div>
                  <h2 className="font-display text-3xl leading-none font-extrabold uppercase md:text-4xl">
                    {step.title}
                  </h2>
                  <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-[#ddd8c8]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <section className="mt-14">
            <h2 className="font-display text-4xl leading-none font-extrabold uppercase">Quick tips</h2>
            <ul className="mt-6 divide-y divide-rule border-y border-rule">
              {careTips.map((tip) => (
                <li key={tip} className="py-4 text-lg leading-snug">
                  {tip}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
