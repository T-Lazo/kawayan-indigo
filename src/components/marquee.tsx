"use client";

import { PauseIcon, PlayIcon } from "@radix-ui/react-icons";
import { useState } from "react";

/** Enough copies to fill a very wide screen while the first one scrolls away. */
const COPIES = 6;

/**
 * Endlessly scrolling line of short facts. Pauses on hover or with its button. Visitors who
 * prefer reduced motion get a single still list instead.
 */
export function Marquee({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="marquee relative border-y border-rule bg-night" data-paused={paused || undefined}>
      <div className="flex overflow-hidden pr-14 motion-reduce:pr-0">
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul
            key={copy}
            aria-hidden={copy > 0 || undefined}
            className={`marquee-copy flex shrink-0 font-label text-[17px] leading-6 font-semibold whitespace-nowrap ${
              copy > 0 ? "motion-reduce:hidden" : "motion-reduce:shrink motion-reduce:flex-wrap"
            }`}
          >
            {items.map((item) => (
              <li key={item} className="flex items-center py-3 md:py-[18px] motion-reduce:py-2 md:motion-reduce:py-2">
                <span className="px-7">{item}</span>
                <span aria-hidden className="size-1.5 rotate-45 bg-thread" />
              </li>
            ))}
          </ul>
        ))}
      </div>
      <button
        type="button"
        aria-label={paused ? "Play moving banner" : "Pause moving banner"}
        onClick={() => setPaused(!paused)}
        className="absolute inset-y-0 right-0 grid w-14 place-items-center border-l border-rule bg-night text-muted hover:text-bone focus-visible:-outline-offset-4 motion-reduce:hidden"
      >
        {paused ? <PlayIcon width={18} height={18} /> : <PauseIcon width={18} height={18} />}
      </button>
    </div>
  );
}
