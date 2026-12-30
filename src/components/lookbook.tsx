"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { moveRow } from "@/components/lookbook-motion";
import { type Photo, photoStyle } from "@/lib/products";

/** Sideways-scrolling row of photos. Swipe, scroll, drag, use the arrow keys, or step with the buttons. */
export function Lookbook({ title, photos }: { title: string; photos: Photo[] }) {
  const track = useRef<HTMLUListElement>(null);
  const step = useRef<(direction: 1 | -1) => void>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft <= 2);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!track.current) return;
    const row = moveRow(track.current);
    step.current = row.step;
    return row.stop;
  }, []);

  const button =
    "press grid size-11 [--press:0.92] place-items-center md:size-[54px] border-[1.5px] border-bone hover:bg-bone hover:text-night aria-disabled:cursor-default aria-disabled:border-rule aria-disabled:bg-transparent aria-disabled:text-muted";

  return (
    <section id="lookbook" aria-labelledby="lookbook-title" className="scroll-mt-(--header-h) pt-12 md:pt-24">
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-4 px-5 md:px-12">
        <h2
          id="lookbook-title"
          className="section-title min-w-0 font-display text-5xl leading-[0.95] font-extrabold wrap-break-word uppercase md:text-7xl"
        >
          {title}
        </h2>
        {/* Nothing to step through when every photo already fits. */}
        <div className={`hidden shrink-0 gap-2 ${atStart && atEnd ? "" : "md:flex"}`}>
          <button
            type="button"
            aria-label="Previous photo"
            aria-disabled={atStart}
            onClick={() => step.current?.(-1)}
            className={button}
          >
            <ArrowLeftIcon width={20} height={20} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            aria-disabled={atEnd}
            onClick={() => step.current?.(1)}
            className={button}
          >
            <ArrowRightIcon width={20} height={20} />
          </button>
        </div>
      </div>
      {/* The side padding lines the first photo up with the heading on every screen width. */}
      <ul
        ref={track}
        data-seam="lookbook"
        tabIndex={0}
        aria-labelledby="lookbook-title"
        className="lookbook-track mt-8 flex cursor-grab snap-x gap-2 overflow-x-auto overscroll-x-contain select-none focus-visible:-outline-offset-2 active:cursor-grabbing md:mt-10 md:gap-3"
      >
        {photos.map((img, i) => (
          // Short enough that the heading and whole photos fit on one screen, hems and shoes included.
          <li
            key={i}
            className="relative h-[min(110vw,max(360px,calc(100svh-320px)),680px)] max-w-[88vw] shrink-0 snap-start"
            style={{ aspectRatio: `${img.width} / ${img.height}` }}
          >
            <div className="lookbook-photo relative h-full overflow-hidden bg-night-2">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                draggable={false}
                sizes={img.width > img.height ? "(min-width: 768px) 1210px, 200vw" : "(min-width: 768px) 545px, 88vw"}
                style={photoStyle(img)}
                className="object-cover"
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
