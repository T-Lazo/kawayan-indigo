import type { Metadata } from "next";
import { HeroPhoto } from "@/components/hero-photo";

export const metadata: Metadata = {
  title: { absolute: "Kawayan Indigo" },
  robots: { index: false, follow: false },
};

/** Just the hero, filling the screen: no menu, no links, nothing to scroll. */
export default function Hello() {
  return (
    <section className="hero hero-only relative h-svh overflow-hidden">
      <HeroPhoto />
      <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(rgb(10_9_10/0)_0px,rgb(10_9_10/.8)_120px,rgb(10_9_10/.88)_100%)] pt-14 md:pt-32">
        <div className="mx-auto max-w-[1440px] px-5 pb-8 md:px-12 md:pb-12">
          <div className="@container">
            <h1 className="font-display text-[20cqw] leading-[0.88] font-black uppercase md:text-[7.5cqw] md:whitespace-nowrap">
              I built <br className="md:hidden" />
              your jeans <br className="md:hidden" />
              a new home
            </h1>
          </div>
          <p className="mt-4 flex items-end justify-between text-[17px] leading-snug md:mt-6 md:text-lg">
            <span>
              Your new website. <br className="md:hidden" />
              I think you might like it. <br className="md:hidden" />
              I&apos;ll show you the rest when I can.
            </span>
            <span>TJ</span>
          </p>
        </div>
      </div>
    </section>
  );
}
