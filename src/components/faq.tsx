import { PlusIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { getFaqs, getTexts } from "@/lib/texts";

/** Questions that open in place, on the cream background. */
export async function Faq() {
  const [faqs, { titles }] = await Promise.all([getFaqs(), getTexts()]);

  return (
    <section aria-labelledby="faq-title" className="bg-bone-2 py-16 text-night md:py-24">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:px-12">
        <h2 id="faq-title" className="min-w-0 font-display text-[clamp(60px,8vw,88px)] leading-[0.9] font-black wrap-break-word uppercase">
          {titles.questions}
        </h2>
        <div className="min-w-0 divide-y divide-night/20 border-y border-night/20">
          {faqs.map(({ question, answer, link }, i) => (
            <details key={i} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl leading-snug font-semibold focus-visible:outline-night [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">{question}</span>
                <PlusIcon
                  aria-hidden
                  width={22}
                  height={22}
                  className="shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <div className="max-w-[56ch] pb-6 text-lg leading-relaxed text-ink-soft">
                <p>{answer}</p>
                {link && (
                  <Link
                    href={link.href}
                    className="mt-3 inline-block max-w-full font-semibold text-night underline decoration-night/40 underline-offset-4 hover:decoration-night focus-visible:outline-night"
                  >
                    {link.label}
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
