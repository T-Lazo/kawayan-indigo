"use client";

import { useEffect, useRef } from "react";
import { createSun, SUN_RING, SUN_SIZE, SUN_TIME } from "@/components/seam-sun";

const STITCH = 14;
const GAP = 8;
/** How far down the screen the needle works while the page scrolls. */
const NEEDLE_AT = 0.68;
/** Where it works by the end of the seam: lower, so the sun comes out as soon as there is room to see it. */
const NEEDLE_AT_END = 0.98;
/** How much scrolling the needle takes to move down there, in screen heights. */
const LOWERING = 1.5;
/** Scroll distance used to even out the needle's speed through loops and sideways runs. */
const SMOOTHING = 260;

const SVG = "http://www.w3.org/2000/svg";
const GOLD = "#d9a13f";
const GOLD_ON_CREAM = "#a8660f";

/**
 * A point the thread passes through, and the direction it is heading there: 0 is right, 90 is down.
 * A second heading makes it turn a corner.
 */
type Point = [x: number, y: number, heading: number, leaving?: number];
type Box = { left: number; right: number; top: number; bottom: number; width: number; height: number };

/**
 * Plans the thread from the live layout, so it always runs through the gaps between photos and
 * clear of the text. Returns nothing if a section it needs is missing.
 */
function plan(root: HTMLElement) {
  const origin = root.getBoundingClientRect();
  const box = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return {
      left: r.left - origin.left,
      right: r.right - origin.left,
      top: r.top - origin.top,
      bottom: r.bottom - origin.top,
      width: r.width,
      height: r.height,
    };
  };
  const find = (name: string) => root.querySelector(`[data-seam="${name}"]`);

  const els = ["lookbook", "row", "how", "steps", "looks", "pair", "care", "care-photos"].map(find);
  if (els.some((el) => !el)) return;
  const [bookEl, rowEl, howEl, stepsEl, looksEl, pairEl, careEl, carePhotosEl] = els as Element[];

  const book = box(bookEl);
  const row = box(rowEl);
  const how = box(howEl);
  const steps = box(stepsEl);
  const stepPhoto = box(stepsEl.lastElementChild!.firstElementChild!);
  const looks = [...looksEl.children].map(box);
  const pair = [...pairEl.children].map((figure) => box(figure.firstElementChild!));
  const care = box(careEl);
  const carePhotos = [...carePhotosEl.children].map(box);

  // The text column, and points a share of the way across it.
  const left = looks[0].left;
  const right = looks[2].right;
  const at = (share: number) => left + share * (right - left);
  // How far the thread swings out beside the photos.
  const swing = Math.min(left / 2, 110);
  const middle = (left + right) / 2;

  const points: Point[] = [];

  // Lookbook: off the pause button, a loop like the one on the back pockets, then in and out of the
  // first photo's edge.
  const loop = book.top - 40;
  points.push(
    [origin.width - 28, 0, 90],
    [at(0.8), 44, 180],
    [at(0.5), loop * 0.62, 90],
    [at(0.56), loop, 0],
    [at(0.62), loop * 0.62, 270],
    [at(0.52), 44, 180],
    [at(0.12), 34, 180],
    [left - swing, 128, 90],
    [left + 34, book.top + book.height * 0.3, 90],
    [left - swing, book.top + book.height * 0.55, 90],
    [left + 34, book.top + book.height * 0.8, 90],
    [left - swing + 6, book.bottom - 10, 90],
    [at(0.14), book.bottom + 34, 0],
    [at(0.38), book.bottom + 30, 0],
    [middle, row.top + 26, 90],
    [middle, row.bottom, 90],
  );

  // How it's done: two scallops like the top of a pocket, then down the outside edge.
  const high = how.top + 70;
  const low = steps.top - 34;
  points.push(
    [at(0.6), low, 0],
    [at(0.7), high, 0],
    [at(0.8), low, 0],
    [at(0.91), high, 0],
    [right + swing, stepPhoto.top + 10, 90],
    [right - 44, stepPhoto.top + stepPhoto.height * 0.36, 90],
    [right + swing, stepPhoto.top + stepPhoto.height * 0.68, 90],
    [right + swing, steps.bottom - 40, 90],
    [at(0.88), how.bottom - 44, 180],
    [at(0.72), how.bottom - 40, 180],
  );

  // On show: a wide loop, then down each gap, in and out through the curved corners.
  const gapA = (looks[1].right + looks[2].left) / 2;
  const gapB = (pair[0].right + pair[1].left) / 2;
  const between = looks[1].bottom;
  points.push(
    [at(0.55), how.bottom + 70, 90],
    [at(0.68), looks[0].top - 34, 0],
    [at(0.86), how.bottom + 90, 270],
    [at(0.77), how.bottom + 44, 180],
    [gapA, looks[2].top + 24, 90],
    [gapA, between - 24, 90],
    [at(0.55), between + 44, 180],
    [at(0.42), (between + pair[0].top) / 2, 90],
    [at(0.52), pair[0].top - 40, 0],
    [gapB, pair[0].top + 40, 90],
    [gapB, pair[0].bottom, 90],
    [at(0.56), pair[0].bottom + 60, 180],
    [at(0.36), pair[0].bottom + 84, 180],
  );

  // Denim care: behind the top photo, along the S between the two, then under the edge of the jeans
  // and out to the sun.
  const [manual, buttons] = carePhotos;
  const seamY = (manual.bottom + buttons.top) / 2;
  // The sun comes out halfway between the jeans and the edge of the screen.
  const sun = { x: (buttons.right + origin.width) / 2, y: care.bottom - 160 };
  points.push(
    [manual.left + manual.width * 0.3, care.top + 10, 100],
    [manual.left + 60, seamY - 60, 100],
    [manual.left + 130, seamY, 0],
    [manual.right - 26, seamY, 0],
    [manual.right + 22, seamY + 56, 90],
    [buttons.right - 46, seamY + (sun.y - seamY) * 0.55, 90],
    [buttons.right + 56, sun.y + 44, 0],
    // Into the sun along the line of its left ray, then once around its centre.
    [sun.x - SUN_SIZE - 8, sun.y, 0],
    [sun.x - SUN_RING, sun.y, 0, 270],
    [sun.x, sun.y - SUN_RING, 0],
    [sun.x + SUN_RING, sun.y, 90],
    [sun.x, sun.y + SUN_RING, 180],
    [sun.x - SUN_RING, sun.y, 270],
  );

  return { points, sun, cream: [how, care], height: origin.height };
}

/** The curve between two points, as an SVG path. */
function curve([x1, y1, arriving, h1 = arriving]: Point, [x2, y2, h2]: Point) {
  const pull = Math.hypot(x2 - x1, y2 - y1) * 0.42;
  const rad = Math.PI / 180;
  const f = (n: number) => n.toFixed(1);
  return `M${f(x1)} ${f(y1)}C${f(x1 + Math.cos(h1 * rad) * pull)} ${f(y1 + Math.sin(h1 * rad) * pull)} ${f(
    x2 - Math.cos(h2 * rad) * pull,
  )} ${f(y2 - Math.sin(h2 * rad) * pull)} ${f(x2)} ${f(y2)}`;
}

/** A dash pattern showing the first `shown` pixels of a piece that begins `start` pixels along the thread. */
function stitches(start: number, shown: number) {
  const end = start + shown;
  const pattern: number[] = [];
  let at = start;
  for (let n = Math.floor(start / (STITCH + GAP)); n * (STITCH + GAP) < end; n++) {
    const from = Math.max(start, n * (STITCH + GAP));
    const to = Math.min(end, n * (STITCH + GAP) + STITCH);
    if (to <= from) continue;
    if (pattern.length) pattern.push(from - at);
    else if (from > start) pattern.push(0, from - start);
    pattern.push(to - from);
    at = to;
  }
  if (!pattern.length) pattern.push(0);
  // End on a gap that covers the rest of the piece.
  return [...pattern, 99999].map((n) => n.toFixed(1)).join(" ");
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** How long the needle takes to go down into the cloth once the last stitch is in, in milliseconds. */
const DIVE = 200;

type Piece = { path: SVGPathElement; start: number; length: number; shown: number };

/** Gold stitching that sews itself down the page, around and behind the photos, as it scrolls, and ends in a stitched sun. */
export function Seam() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const thread = svg.querySelector<SVGGElement>("[data-thread]")!;
    const needle = svg.querySelector<SVGGElement>("[data-needle]")!;
    const sun = createSun(svg);

    const dye = svg.querySelector("linearGradient")!;

    let pieces: Piece[] = [];
    let cream: Box[] = [];
    let total = 0;
    /** Thread length sewn by the time the needle has travelled each 10px down the page. */
    let table: number[] = [];
    let sewn = 0;
    /** How far into sewing the sun we are, in milliseconds, or null while the seam is unfinished. */
    let ending: number | null = null;
    let last = 0;
    let frame = 0;
    let size = "";

    const pointAt = (length: number) => {
      const piece = pieces.findLast((p) => p.start <= length) ?? pieces[0];
      return piece.path.getPointAtLength(length - piece.start);
    };

    const draw = () => {
      for (const piece of pieces) {
        const shown = Math.max(0, Math.min(piece.length, sewn - piece.start));
        if (shown === piece.shown) continue;
        piece.shown = shown;
        piece.path.style.visibility = shown > 0 ? "visible" : "hidden";
        if (shown > 0) piece.path.setAttribute("stroke-dasharray", stitches(piece.start, shown));
      }
      const working = !still.matches && sewn > 2 && ending === null;
      needle.style.visibility = working ? "visible" : "hidden";
      if (working) aim(1);
    };

    /** Puts the needle at the end of the thread. `out` is how much of it is still above the cloth. */
    const aim = (out: number) => {
      const tip = pointAt(sewn);
      const back = pointAt(Math.max(0, sewn - 6));
      const angle = (Math.atan2(tip.y - back.y, tip.x - back.x) * 180) / Math.PI;
      needle.setAttribute("transform", `translate(${tip.x} ${tip.y}) rotate(${angle}) scale(${out} 1)`);
      needle.style.color = cream.some((c) => tip.y > c.top && tip.y < c.bottom) ? "var(--color-night)" : "";
    };

    /** Draws the ending as it looks `ms` in. Null puts everything back to how it was before. */
    const drawEnding = (ms: number | null) => {
      sun.draw(ms);
      if (ms === null) return;
      const dive = clamp(ms / DIVE);
      needle.style.visibility = dive < 1 ? "visible" : "hidden";
      if (dive < 1) aim(1 - dive * dive);
    };

    const goal = () => {
      if (still.matches) return total;
      // Very tall screens reach the end of the page before the needle would get to the sun.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) return total;
      const top = -root.getBoundingClientRect().top;
      const end = (table.length - 1) * 10 - window.innerHeight * NEEDLE_AT_END;
      const near = clamp(1 - (end - top) / (window.innerHeight * LOWERING));
      const lowered = near * near * (3 - 2 * near);
      const y = top + window.innerHeight * (NEEDLE_AT + (NEEDLE_AT_END - NEEDLE_AT) * lowered);
      const i = Math.max(0, Math.min(table.length - 1, y / 10));
      const low = table[Math.floor(i)];
      return low + (table[Math.ceil(i)] - low) * (i % 1);
    };

    // The needle catches up with the scroll over a few frames, so wheel steps don't make it jump.
    const step = (now: number) => {
      const passed = Math.min(50, now - last);
      last = now;
      frame = 0;
      if (!pieces.length) return;
      const target = goal();
      const left = target - sewn;
      sewn += Math.abs(left) < 0.5 ? left : left * 0.22;

      const finished = sewn >= total;
      if (finished && ending === null) ending = still.matches ? SUN_TIME : 0;
      else if (finished) ending = Math.min(SUN_TIME, ending! + passed);
      else if (ending !== null) {
        ending = null;
        drawEnding(null);
      }

      draw();
      if (ending !== null) drawEnding(ending);
      if (left || (ending !== null && ending < SUN_TIME)) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const build = () => {
      const next = svg.getClientRects().length ? plan(root) : undefined;
      thread.replaceChildren();
      pieces = [];
      size = "";
      needle.style.visibility = "hidden";
      sun.draw(null);
      if (!next) return;

      cream = next.cream;
      // One gradient with hard edges, so the gold deepens exactly where a cream section starts.
      dye.setAttribute("y2", `${next.height}`);
      dye.replaceChildren(
        ...cream.flatMap(({ top, bottom }) =>
          [
            [top, GOLD],
            [top, GOLD_ON_CREAM],
            [bottom, GOLD_ON_CREAM],
            [bottom, GOLD],
          ].map(([y, colour]) => {
            const stop = document.createElementNS(SVG, "stop");
            stop.setAttribute("offset", `${Number(y) / next.height}`);
            stop.setAttribute("stop-color", `${colour}`);
            return stop;
          }),
        ),
      );
      total = 0;
      const reached: [y: number, length: number][] = [];
      for (let i = 1; i < next.points.length; i++) {
        const path = document.createElementNS(SVG, "path");
        path.setAttribute("d", curve(next.points[i - 1], next.points[i]));
        path.style.visibility = "hidden";
        thread.append(path);
        const length = path.getTotalLength();
        pieces.push({ path, start: total, length, shown: 0 });
        for (let d = 0; d < length; d += 8) reached.push([path.getPointAtLength(d).y, total + d]);
        total += length;
      }

      sun.place(next.sun.x, next.sun.y);

      // For each height, the length at which the thread first gets that far down...
      const lowest = Math.max(...reached.map(([y]) => y));
      const rows = Math.ceil(lowest / 10) + 10;
      const first: number[] = [];
      let k = 0;
      for (let i = 0; i <= rows; i++) {
        while (k < reached.length && reached[k][0] < i * 10) k++;
        first.push(k < reached.length ? reached[k][1] : total);
      }
      // ...averaged over its neighbours, so loops are sewn steadily instead of all at once.
      table = first.map((_, i) => {
        const reach = Math.min(SMOOTHING / 10, i, rows - i);
        const near = first.slice(i - reach, i + reach + 1);
        return near.reduce((sum, length) => sum + length, 0) / near.length;
      });

      // Already scrolled past the end: show it finished instead of playing it.
      sewn = goal();
      ending = sewn >= total ? SUN_TIME : null;
      draw();
      drawEnding(ending);
    };

    // Rebuilds only when the page really changes size.
    const resize = new ResizeObserver(() => {
      const now = `${root.offsetWidth}x${root.offsetHeight}`;
      if (now === size) return;
      build();
      size = now;
    });
    resize.observe(root);
    window.addEventListener("scroll", wake, { passive: true });
    still.addEventListener("change", wake);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", wake);
      still.removeEventListener("change", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={svgRef} aria-hidden className="seam text-bone">
      <defs>
        <linearGradient id="seam-gold" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" />
        <radialGradient id="sun-glow">
          <stop offset="0.1" stopColor="#ffc95a" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ffdf95" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff3cf" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* The glow sits under the thread, and the sun over it. */}
      <g data-sun style={{ visibility: "hidden" }}>
        <circle data-glow r="1" fill="url(#sun-glow)" />
      </g>
      <g data-thread fill="none" stroke="url(#seam-gold)" strokeWidth={3} />
      <g data-sun style={{ visibility: "hidden" }}>
        <g data-stitches fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* A sewing needle, drawn pointing right with its eye where the thread ends. */}
      <g data-needle fill="currentColor" style={{ visibility: "hidden" }}>
        <path
          fillRule="evenodd"
          d="M-4 0C-4 -2.6 -1 -3 4 -3L16 -2.4L40 0L16 2.4L4 3C-1 3 -4 2.6 -4 0ZM0 0C0 1 1 1.2 3 1.2H9V-1.2H3C1 -1.2 0 -1 0 0Z"
        />
      </g>
    </svg>
  );
}
