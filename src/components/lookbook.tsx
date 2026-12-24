"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { type Photo, photoStyle } from "@/lib/products";

/** Sideways-scrolling row of photos. Swipe, scroll, use the arrow keys, or step with the buttons. */
export function Lookbook({ photos }: { photos: Photo[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [nudge, setNudge] = useState(false);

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

  // The first time the row is mostly in view, it slides left and back to show there is more to see.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (el.scrollLeft <= 2) setNudge(true);
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  /** Moves to the next or previous photo's resting position. */
  const step = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement;
    const stops = [...el.children].map((child) => (child as HTMLElement).offsetLeft - first.offsetLeft);
    const left =
      direction === 1
        ? stops.find((stop) => stop > el.scrollLeft + 4)
        : stops.findLast((stop) => stop < el.scrollLeft - 4);
    if (left !== undefined) el.scrollTo({ left });
  };

  const button =
    "grid size-11 place-items-center md:size-[54px] border-[1.5px] border-bone hover:bg-bone hover:text-night aria-disabled:cursor-default aria-disabled:border-rule aria-disabled:bg-transparent aria-disabled:text-muted";

  return (
    <section id="lookbook" aria-labelledby="lookbook-title" className="scroll-mt-(--header-h) pt-16 md:pt-24">
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-4 px-5 md:px-12">
        <h2 id="lookbook-title" className="font-display text-5xl leading-[0.95] font-extrabold uppercase md:text-7xl">
          Lookbook
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous photo"
            aria-disabled={atStart}
            onClick={() => step(-1)}
            className={button}
          >
            <ArrowLeftIcon width={20} height={20} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            aria-disabled={atEnd}
            onClick={() => step(1)}
            className={button}
          >
            <ArrowRightIcon width={20} height={20} />
          </button>
        </div>
      </div>
      {/* The side padding lines the first photo up with the heading on every screen width. */}
      <ul
        ref={track}
        tabIndex={0}
        data-nudge={nudge || undefined}
        aria-labelledby="lookbook-title"
        className="lookbook-track mt-8 flex snap-x gap-2 overflow-x-auto overscroll-x-contain focus-visible:-outline-offset-2 motion-safe:scroll-smooth md:mt-10 md:gap-3"
      >
        {photos.map((img, i) => (
          // Short enough that the heading and whole photos fit on one screen, hems and shoes included.
          <li
            key={img.src}
            className="relative h-[min(110vw,max(360px,calc(100svh-320px)),680px)] max-w-[88vw] shrink-0 snap-start"
            style={{ aspectRatio: `${img.width} / ${img.height}` }}
          >
            <div
              className="lookbook-photo relative h-full overflow-hidden bg-night-2"
              style={{ animationDelay: `${300 + i * 70}ms` }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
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
