"use client";

import { useEffect, useRef, useState } from "react";
import { HeroPhoto, marks } from "@/components/hero-photo";

/** The sewing starts once the light is up, and runs slower than on the home page. */
const DELAY = 0.35;
const PACE = 1.4;

const mark = marks[0].threads[0];

const headline = ["I built", "your jeans", "a new home"];
const lines = ["Your new website.", "I think you might like it.", "I'll show you the rest when I can."];

/** A pool of warm light in the dark that follows the needle, then opens up to show the photo. */
function NeedleLight() {
  const path = useRef<SVGPathElement>(null);
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const line = path.current;
    const el = light.current;
    if (!line || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const length = line.getTotalLength();
    // Percentages of the photo, so the light stays on the thread at any size.
    const at = (t: number) => {
      const { x, y } = line.getPointAtLength(length * t);
      return { transform: `translate(${(x / 3840) * 100}%, ${(y / 2560) * 100}%)` };
    };
    const run = el.animate(
      Array.from({ length: 61 }, (_, i) => at(i / 60)),
      {
        delay: (DELAY + mark.start * PACE) * 1000,
        duration: mark.duration * PACE * 1000,
        easing: "cubic-bezier(0.45, 0, 0.35, 1)",
        fill: "both",
      },
    );
    run.pause();
    // Wait for the photo, which is what sets the sewing going.
    const photo = el.closest(".hero-photo");
    const begin = () => photo?.hasAttribute("data-sewing") && run.play();
    const watch = new MutationObserver(begin);
    if (photo) watch.observe(photo, { attributes: true, attributeFilter: ["data-sewing"] });
    begin();
    return () => {
      watch.disconnect();
      run.cancel();
    };
  }, []);

  return (
    <div aria-hidden className="teaser-stage">
      <svg viewBox="1320 860 800 600" className="teaser-glow">
        <path ref={path} d={mark.path} />
      </svg>
      <div ref={light} className="teaser-light">
        <div />
      </div>
      <div className="teaser-dark" />
    </div>
  );
}

/** The hero as a short opening: a light finds the pocket, the mark is sewn, then the words arrive. */
export function HeroTeaser() {
  const [run, setRun] = useState(0);

  return (
    <section className="hero hero-only relative h-svh overflow-hidden" data-again={run > 0 || undefined}>
      <div key={run} className="contents">
        <HeroPhoto delay={DELAY} pace={PACE} blur={false}>
          <NeedleLight />
        </HeroPhoto>
      </div>
      <button
        type="button"
        aria-label="Sew it again"
        onClick={() => setRun((n) => n + 1)}
        className="absolute inset-0 cursor-default focus-visible:-outline-offset-4"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 pt-14 md:pt-32">
        <div
          aria-hidden
          className="teaser-shade absolute inset-0 bg-[linear-gradient(rgb(10_9_10/0)_0px,rgb(10_9_10/.8)_120px,rgb(10_9_10/.88)_100%)]"
        />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-8 md:px-12 md:pb-12">
          <div className="@container">
            <h1 className="font-display text-[20cqw] leading-[0.88] font-black uppercase md:text-[7.5cqw] md:whitespace-nowrap">
              {headline.map((words, i) => (
                <span key={words} className="teaser-line block overflow-clip md:inline-block">
                  <span className="block" style={{ "--i": i } as React.CSSProperties}>
                    {words}
                    {i < headline.length - 1 && <>&nbsp;</>}
                  </span>
                </span>
              ))}
            </h1>
          </div>
          <p className="mt-4 flex items-end justify-between text-[17px] leading-snug md:mt-6 md:text-lg">
            <span>
              {lines.map((line, i) => (
                <span
                  key={line}
                  className="teaser-small block md:inline"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {line}{" "}
                </span>
              ))}
            </span>
            <span className="teaser-small" style={{ "--i": 3 } as React.CSSProperties}>
              TJ
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
