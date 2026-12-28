import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ParcelIcon } from "@/components/icons";

const FLIGHT = 850;
const LANDING = { duration: 360, delay: FLIGHT };

/** The order behind the carabao. A pair just added flies over from its button and lands on top. */
export function ParcelPile({ from }: { from: DOMRect | null }) {
  const pile = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [top, bottom] = pile.current!.children;
    const to = top.getBoundingClientRect();
    // A long list leaves the pile no room, so there's nothing to land on.
    if (!to.width) return;

    // The bag is still sliding in, so aim for where the pile ends up.
    const toX = to.x + window.innerWidth - pile.current!.closest("[role=dialog]")!.getBoundingClientRect().right;
    const fromX = from.x + (from.width - to.width) / 2;
    const fromY = from.y + (from.height - to.height) / 2;
    const peak = Math.min(fromY, to.y) - 120;

    const moves = [
      flyer.current!.animate({ translate: [`${fromX}px`, `${toX}px`], opacity: [1, 1] }, { duration: FLIGHT, easing: "ease-in-out" }),
      flyer.current!.firstElementChild!.animate(
        [
          { transform: `translateY(${fromY}px) scale(0.6)`, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
          { transform: `translateY(${peak}px) scale(1.5) rotate(-12deg)`, offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
          { transform: `translateY(${to.y}px)` },
        ],
        FLIGHT,
      ),
      top.animate({ opacity: [0, 0] }, FLIGHT),
      top.animate(
        [
          { transform: "none" },
          { transform: "translateY(6px) scale(1.08, 0.82)", offset: 0.25 },
          { transform: "translateY(-7px) rotate(2deg)", offset: 0.6 },
          { transform: "none" },
        ],
        LANDING,
      ),
      bottom.animate([{ transform: "none" }, { transform: "scale(1.04, 0.87)", offset: 0.25 }, { transform: "none", offset: 0.6 }, { transform: "none" }], LANDING),
    ];
    return () => moves.forEach((move) => move.cancel());
  }, [from]);

  return (
    <>
      <div ref={pile} className="parcels flex flex-col items-end text-thread">
        <ParcelIcon width={54} height={48} className="mr-[-3px] mb-[-2px]" />
        <ParcelIcon width={68} height={46} />
      </div>
      {from &&
        createPortal(
          <div ref={flyer} aria-hidden className="pointer-events-none fixed top-0 left-0 z-60 text-thread opacity-0">
            <ParcelIcon width={54} height={48} className="bg-night" />
          </div>,
          document.body,
        )}
    </>
  );
}
