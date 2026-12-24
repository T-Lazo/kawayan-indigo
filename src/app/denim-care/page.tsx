import type { Metadata } from "next";
import Image from "next/image";
import { StepArt } from "@/components/care/step-art";
import { PageHeading } from "@/components/page-heading";
import { careSteps, careTips } from "@/lib/care";
import { photo } from "@/lib/products";

export const metadata: Metadata = {
  title: "Denim Care",
  description: "How to wash, dry and store raw selvedge denim so it lasts and wears in well.",
};

const insideOut = photo("DSCF4013.jpg", 2080, 3120, "Binakol turned inside out, from the waistband to the hems");
const manual = photo("denim-manual.jpg", 2080, 1387, "The Denim Manual, a book bound in denim, lying on raw denim");

/** Gold for the thread, blue for the indigo, grey for the inside of the denim. */
const panels = [
  "[--panel:var(--color-thread)] text-night",
  "[--panel:var(--color-denim)] text-bone",
  "[--panel:var(--color-weft)] text-night",
];

export default function DenimCarePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <PageHeading eyebrow="Care guide" title="Denim Care" />

      <p className="mt-8 text-[clamp(1.25rem,2.4vw,1.625rem)] leading-snug text-bone">
        <span className="min-[56.25rem]:block">
          Proper care extends the life of your denim and keeps it looking its best.{" "}
        </span>
        <span className="min-[56.25rem]:block">
          Expect Binakol to shrink 1–3% on its first wash, and Haligi-01 1–5%.
        </span>
      </p>

      <ol className="mt-10 grid gap-3 min-[56.25rem]:grid-cols-3">
        {careSteps.map((step, i) => (
          <li
            key={step.title}
            className={`flex flex-col overflow-hidden bg-(--panel) sm:max-[56.25rem]:grid sm:max-[56.25rem]:grid-cols-[1.2fr_1fr] sm:max-[56.25rem]:items-end ${panels[i]}`}
          >
            <div className="p-6 min-[75rem]:p-8 sm:max-[56.25rem]:self-start">
              <span aria-hidden className="block font-display text-6xl leading-none font-black">
                {i + 1}
              </span>
              <h2 className="mt-3 text-balance font-display text-[34px] leading-none font-extrabold uppercase min-[75rem]:text-[40px]">
                {step.title}
              </h2>
              <p className="mt-3 max-w-[44ch] text-[17px] leading-relaxed">{step.body}</p>
            </div>
            <StepArt step={i} className="mt-auto w-full" />
          </li>
        ))}
      </ol>

      {/* The jeans set the height: the book fills whatever the tips leave, so both columns end level. */}
      <div className="mt-3 grid gap-3 min-[56.25rem]:grid-cols-2">
        <div className="relative aspect-[2/3] overflow-hidden bg-night-2">
          <Image
            src={insideOut.src}
            alt={insideOut.alt}
            fill
            sizes="(min-width: 900px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[3/2] overflow-hidden bg-night-2 min-[56.25rem]:aspect-auto min-[56.25rem]:min-h-[200px] min-[56.25rem]:flex-1">
            <Image
              src={manual.src}
              alt={manual.alt}
              fill
              sizes="(min-width: 900px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <section className="bg-bone-2 p-6 text-night min-[75rem]:p-10">
            <h2 className="font-display text-4xl leading-none font-extrabold uppercase min-[75rem]:text-5xl">
              Quick tips
            </h2>
            <ul className="mt-4 divide-y divide-night/20 border-t border-night/20 min-[75rem]:mt-6">
              {careTips.map((tip) => (
                <li
                  key={tip}
                  className="py-2.5 text-base leading-snug last:pb-0 min-[75rem]:py-4 min-[75rem]:text-lg min-[75rem]:leading-snug"
                >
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
