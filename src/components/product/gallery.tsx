"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeftIcon, ChevronRightIcon, Cross1Icon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { photoStyle, type Photo } from "@/lib/products";

/**
 * Swipeable row on phones; on wider screens the first photo runs full width and the rest sit in pairs.
 * A lone photo at the end also runs full width, so the grid never ends on an empty slot.
 * Clicking any photo opens it uncropped at its original proportions.
 */
export function Gallery({ images }: { images: Photo[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const loneLast = (images.length - 1) % 2 === 1;
  const active = activeIndex !== null ? images[activeIndex] : null;

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((cur) => (cur === null ? null : (cur + delta + images.length) % images.length));
    },
    [images.length],
  );

  useEffect(() => {
    if (activeIndex === null || images.length < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, images.length, step]);

  return (
    <>
      <div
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
              onClick={() => setActiveIndex(i)}
              aria-label={`View full photo: ${img.alt}`}
              className={`group relative aspect-[4/5] w-[86vw] shrink-0 snap-start cursor-zoom-in overflow-hidden bg-night-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bone md:w-auto ${
                wide ? "md:col-span-2" : ""
              }`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : undefined}
                sizes={wide ? "(min-width: 768px) 55vw, 86vw" : "(min-width: 768px) 28vw, 86vw"}
                style={photoStyle(img)}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </button>
          );
        })}
      </div>

      <Dialog.Root
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-night/95 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center">
            <Dialog.Popup className="relative flex h-dvh w-screen flex-col outline-none transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0">
              {active && activeIndex !== null && (
                <>
                  <div className="flex h-(--header-h) shrink-0 items-center justify-between px-5 md:px-10">
                    <span className="font-label text-sm text-muted">
                      {activeIndex + 1} / {images.length}
                    </span>
                    <Dialog.Title className="sr-only md:not-sr-only md:truncate md:px-6 md:font-label md:text-sm md:text-muted">
                      {active.alt}
                    </Dialog.Title>
                    <Dialog.Close
                      aria-label="Close photo"
                      className="-mr-2 inline-flex size-11 cursor-pointer items-center justify-center text-bone hover:text-white"
                    >
                      <Cross1Icon width={20} height={20} />
                    </Dialog.Close>
                  </div>

                  <div
                    onClick={(e) => {
                      if (e.target === e.currentTarget) setActiveIndex(null);
                    }}
                    className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 md:px-20 md:pb-8"
                  >
                    {images.length > 1 && (
                      <button
                        type="button"
                        aria-label="Previous photo"
                        onClick={() => step(-1)}
                        className="absolute left-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center border border-rule bg-night/80 text-bone hover:border-bone hover:text-white md:left-6"
                      >
                        <ChevronLeftIcon width={22} height={22} />
                      </button>
                    )}

                    <Image
                      key={active.src}
                      src={active.src}
                      alt={active.alt}
                      width={active.width}
                      height={active.height}
                      sizes="(min-width: 768px) 90vw, 100vw"
                      style={active.flip ? { transform: "scaleX(-1)" } : undefined}
                      className="h-auto max-h-full w-auto max-w-full cursor-zoom-out object-contain select-none"
                      onClick={() => setActiveIndex(null)}
                    />

                    {images.length > 1 && (
                      <button
                        type="button"
                        aria-label="Next photo"
                        onClick={() => step(1)}
                        className="absolute right-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center border border-rule bg-night/80 text-bone hover:border-bone hover:text-white md:right-6"
                      >
                        <ChevronRightIcon width={22} height={22} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
