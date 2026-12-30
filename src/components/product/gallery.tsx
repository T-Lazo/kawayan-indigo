"use client";

import Image from "next/image";
import { useCallback, useRef, useState, ViewTransition } from "react";
import { flushSync } from "react-dom";
import { PhotoViewer } from "@/components/product/photo-viewer";
import { photoStyle, type Photo } from "@/lib/products";

/** Full-length photos show their lower part, so the hems stay in view. A photo's own position wins. */
const hems = ({ width, height }: Photo) => (height / width > 1.6 ? "50% 100%" : undefined);

/**
 * Swipeable row on phones; on wider screens the first photo runs full width and the rest sit in pairs.
 * A lone photo at the end also runs full width, so the grid never ends on an empty slot.
 * Clicking any photo opens it uncropped at its original proportions.
 * The first photo grows out of the shop card with the same transition `name`.
 */
export function Gallery({ images, name }: { images: Photo[]; name: string }) {
  const [opened, setOpened] = useState<number | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const loneLast = (images.length - 1) % 2 === 1;

  const thumbnail = useCallback((i: number) => {
    const button = row.current?.children[i] as HTMLElement | undefined;
    if (!row.current || !button) return null;
    row.current.scrollTo({ left: button.offsetLeft - row.current.offsetLeft, behavior: "instant" });
    return button.querySelector("img");
  }, []);

  const close = useCallback((i: number) => {
    // Gone before focus moves, because the viewer keeps focus inside itself while it's open.
    flushSync(() => setOpened(null));
    (row.current?.children[i] as HTMLElement | undefined)?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <div
        ref={row}
        role="region"
        aria-label="Product photos"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:grid md:grid-cols-2 md:overflow-visible"
      >
        {images.map((img, i) => {
          const wide = i === 0 || (loneLast && i === images.length - 1);
          return (
            <button
              key={img.src}
              type="button"
              onClick={() => setOpened(i)}
              aria-label={`View full photo: ${img.alt}`}
              className={`group relative aspect-[4/5] w-[86vw] shrink-0 snap-start cursor-zoom-in overflow-hidden bg-night-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bone md:w-auto ${
                wide ? "md:col-span-2" : ""
              }`}
            >
              <ViewTransition name={i === 0 ? name : undefined} share="photo-grow" default="none">
                <div className="absolute inset-0 overflow-hidden">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    sizes={wide ? "(min-width: 768px) 55vw, 86vw" : "(min-width: 768px) 28vw, 86vw"}
                    style={photoStyle({ ...img, position: img.position ?? hems(img) })}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>
              </ViewTransition>
            </button>
          );
        })}
      </div>

      {opened !== null && <PhotoViewer images={images} start={opened} thumbnail={thumbnail} onClose={close} />}
    </>
  );
}
