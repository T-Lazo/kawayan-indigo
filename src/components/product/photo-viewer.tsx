"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeftIcon, ChevronRightIcon, Cross1Icon } from "@radix-ui/react-icons";
import Image from "next/image";
import { type Ref, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/products";

const OPEN: KeyframeAnimationOptions = { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const CLOSE: KeyframeAnimationOptions = { duration: 300, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" };
const FADE: KeyframeAnimationOptions = { duration: 160, easing: "ease-out", fill: "forwards" };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Where a full photo has to sit to line up exactly with its cropped thumbnail, as a transform and a
 * clip. Null when the thumbnail is off screen, in which case the photo just fades.
 */
function overThumbnail(full: HTMLElement, thumb: HTMLImageElement, photo: Photo): Keyframe | null {
  const box = thumb.closest("button")!.getBoundingClientRect();
  if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) return null;

  const to = full.getBoundingClientRect();
  const width = Math.max(box.width, (box.height * photo.width) / photo.height);
  const height = (width * photo.height) / photo.width;
  const [x, y] = getComputedStyle(thumb)
    .objectPosition.split(" ")
    .map((v) => parseFloat(v) / 100);
  const left = box.left + (box.width - width) * (photo.flip ? 1 - x : x);
  const top = box.top + (box.height - height) * y;
  const scale = width / to.width;

  const inset = {
    top: (box.top - top) / scale,
    right: (left + width - box.right) / scale,
    bottom: (top + height - box.bottom) / scale,
    left: (box.left - left) / scale,
  };
  // A mirrored photo is clipped before it's mirrored, so its sides swap.
  const [r, l] = photo.flip ? [inset.left, inset.right] : [inset.right, inset.left];
  return {
    transform: `translate(${left + width / 2 - (to.left + to.width / 2)}px, ${top + height / 2 - (to.top + to.height / 2)}px) scale(${scale})${photo.flip ? " scaleX(-1)" : ""}`,
    clipPath: `inset(${inset.top}px ${r}px ${inset.bottom}px ${l}px)`,
  };
}

const atRest = (photo: Photo): Keyframe => ({
  transform: `translate(0px, 0px) scale(1)${photo.flip ? " scaleX(-1)" : ""}`,
  clipPath: "inset(0px 0px 0px 0px)",
});

type ViewerProps = {
  images: Photo[];
  start: number;
  /** Finds the thumbnail for a photo, bringing it into view in its row if needed. */
  thumbnail: (index: number) => HTMLImageElement | null;
  onClose: (index: number) => void;
};

/**
 * Every product photo in full, one per screen. Swipe, use the arrows or press the arrow keys. A photo
 * grows out of its thumbnail and shrinks back into it, or fades for visitors who prefer reduced motion.
 */
export function PhotoViewer(props: ViewerProps) {
  /** Lets the photo shrink back before anything is taken away. */
  const close = useRef<() => void>(null);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && close.current?.()}>
      <Dialog.Portal>
        <Viewer {...props} closeRef={close} />
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Inside the portal, so its elements are on the page by the time it measures them. */
function Viewer({ images, start, thumbnail, onClose, closeRef }: ViewerProps & { closeRef: Ref<() => void> }) {
  const [index, setIndex] = useState(start);
  const strip = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  /** Where the arrows are heading, so quick presses add up. */
  const target = useRef(start);
  const closing = useRef(false);
  /** The thumbnail left empty while its photo is out of it, so the photo never shows twice. */
  const emptied = useRef<HTMLImageElement>(null);

  const empty = (thumb: HTMLImageElement | null) => {
    if (emptied.current) emptied.current.style.visibility = "";
    if (thumb) thumb.style.visibility = "hidden";
    emptied.current = thumb;
  };

  const photoAt = (i: number) => strip.current?.children[i]?.querySelector("img") ?? null;

  useLayoutEffect(() => {
    const row = strip.current;
    const full = photoAt(start);
    if (!row || !full) return;
    row.scrollTo({ left: start * row.clientWidth, behavior: "instant" });

    const thumb = thumbnail(start);
    // The thumbnail stands in until the full photo has loaded.
    if (thumb) full.style.background = `center / 100% 100% url("${thumb.currentSrc}")`;
    backdrop.current?.animate({ opacity: [0, 1] }, { duration: 260, easing: "ease-out" });
    popup.current
      ?.querySelectorAll("[data-controls]")
      .forEach((el) => el.animate({ opacity: [0, 1] }, { duration: 260, easing: "ease-out" }));

    const from = !calm() && thumb && overThumbnail(full, thumb, images[start]);
    if (from) {
      full.animate([from, atRest(images[start])], OPEN);
      empty(thumb);
    } else full.animate({ opacity: [0, 1] }, { duration: 160 });
    return () => empty(null);
    // Only ever runs as the viewer opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const full = photoAt(index);
    const thumb = thumbnail(index);
    if (!full) return onClose(index);

    // Closing part way through opening carries on from wherever the photo has got to.
    const now = getComputedStyle(full);
    const from: Keyframe = {
      transform: now.transform === "none" ? atRest(images[index]).transform : now.transform,
      clipPath: now.clipPath === "none" ? atRest(images[index]).clipPath : now.clipPath,
    };
    full.getAnimations().forEach((a) => a.cancel());
    const to = !calm() && thumb && overThumbnail(full, thumb, images[index]);
    empty(to ? thumb : null);
    const leave = to ? full.animate([from, to], CLOSE) : full.animate({ opacity: 0 }, FADE);

    const fade = { ...FADE, duration: to ? 260 : 160 };
    backdrop.current?.animate({ opacity: 0 }, fade);
    popup.current?.querySelectorAll("[data-controls]").forEach((el) => el.animate({ opacity: 0 }, FADE));
    const done = () => onClose(index);
    leave.finished.then(done, done);
  }, [images, index, onClose, thumbnail]);

  useImperativeHandle(closeRef, () => close, [close]);

  const step = useCallback(
    (delta: number) => {
      const row = strip.current;
      const next = target.current + delta;
      if (!row || next < 0 || next >= images.length) return;
      target.current = next;
      row.scrollTo({ left: next * row.clientWidth, behavior: calm() ? "instant" : "smooth" });
    },
    [images.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  // Turning a phone changes the width of every photo, so keep the same one in view.
  useEffect(() => {
    const keep = () =>
      strip.current?.scrollTo({ left: target.current * strip.current.clientWidth, behavior: "instant" });
    window.addEventListener("resize", keep);
    return () => window.removeEventListener("resize", keep);
  }, []);

  const arrow =
    "press absolute top-1/2 z-10 -mt-[22px] hidden size-11 cursor-pointer items-center justify-center border border-rule bg-night/80 text-bone [--press:0.9] hover:border-bone hover:text-white aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:border-rule md:inline-flex";

  return (
    <>
      <Dialog.Backdrop ref={backdrop} className="fixed inset-0 z-50 bg-night/95" />
      <Dialog.Viewport className="fixed inset-0 z-50">
        <Dialog.Popup ref={popup} className="relative flex h-dvh w-screen flex-col outline-none">
          <div data-controls className="flex h-(--header-h) shrink-0 items-center justify-between px-5 md:px-10">
            <span aria-live="polite" className="font-label text-sm text-muted">
              {index + 1} / {images.length}
            </span>
            <Dialog.Title className="sr-only md:not-sr-only md:truncate md:px-6 md:font-label md:text-sm md:text-muted">
              {images[index].alt}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close photo"
              className="press -mr-2 inline-flex size-11 cursor-pointer items-center justify-center text-bone [--press:0.88] hover:text-white"
            >
              <Cross1Icon width={20} height={20} />
            </Dialog.Close>
          </div>

          <div className="relative min-h-0 flex-1">
            <div
              ref={strip}
              onScroll={(e) => {
                const { scrollLeft, clientWidth } = e.currentTarget;
                setIndex(Math.min(images.length - 1, Math.max(0, Math.round(scrollLeft / clientWidth))));
              }}
              onScrollEnd={(e) => {
                target.current = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
              }}
              className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]"
            >
              {images.map((img, i) => (
                <div
                  key={img.src}
                  onClick={close}
                  className="w-full shrink-0 cursor-zoom-out snap-center snap-always px-4 pb-6 md:px-20 md:pb-8"
                >
                  {/* Sized from the room there is, so the photo has its shape before it loads. */}
                  <div className="grid size-full place-items-center [container-type:size]">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      width={img.width}
                      height={img.height}
                      loading={i === start ? "eager" : "lazy"}
                      sizes="(min-width: 768px) 90vw, 100vw"
                      style={{
                        width: `min(100cqw, ${(100 * img.width) / img.height}cqh)`,
                        transform: img.flip ? "scaleX(-1)" : undefined,
                      }}
                      className="h-auto max-w-none select-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            {images.length > 1 && (
              <div data-controls>
                <button
                  type="button"
                  aria-label="Previous photo"
                  aria-disabled={index === 0}
                  onClick={() => step(-1)}
                  className={`${arrow} left-6`}
                >
                  <ChevronLeftIcon width={22} height={22} />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  aria-disabled={index === images.length - 1}
                  onClick={() => step(1)}
                  className={`${arrow} right-6`}
                >
                  <ChevronRightIcon width={22} height={22} />
                </button>
              </div>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Viewport>
    </>
  );
}
