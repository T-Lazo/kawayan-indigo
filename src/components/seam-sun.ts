/**
 * The embroidered sun that finishes the seam on the home page: eight rays, like the sun on the
 * Philippine flag, drawn as satin stitch in the seam's own gold thread.
 */

const SVG = "http://www.w3.org/2000/svg";

/** From the centre to the tips of the rays. */
export const SUN_SIZE = 104;
/** The stitched ring around the centre. The seam itself sews this part. */
export const SUN_RING = 28;

/** When each part happens, in milliseconds after the ring is closed. */
const CENTRE = { start: 120, length: 420 };
const RAYS = { start: 420, apart: 75, length: 420 };
const GLOW = { start: 380, swell: 900, fade: 1500 };
export const SUN_TIME = GLOW.start + GLOW.swell + GLOW.fade;

const DARK_GOLD = "#a8660f";
const GOLD = "#dfa136";
const FRESH = "#fff3cf";

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const easeOut = (n: number) => 1 - (1 - n) ** 3;
const easeInOut = (n: number) => n * n * (3 - 2 * n);

/** Satin stitch: thread laid side to side while it moves along, `width` wide on each side. */
function satin(from: number, to: number, width: (along: number) => number, angle: number, centre = 0) {
  const points: string[] = [];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const count = Math.round(Math.abs(to - from) / 1.35);
  for (let i = 0; i <= count; i++) {
    const along = centre + from + ((to - from) * i) / count;
    const side = width(i / count) * (i % 2 ? 1 : -1);
    points.push(`${(along * cos - side * sin).toFixed(2)} ${(along * sin + side * cos).toFixed(2)}`);
  }
  return points;
}

/** Sets up the sun inside the seam's drawing. */
export function createSun(svg: SVGSVGElement) {
  const groups = [...svg.querySelectorAll<SVGGElement>("[data-sun]")];
  const glow = svg.querySelector<SVGElement>("[data-glow]")!;
  const cloth = svg.querySelector<SVGGElement>("[data-stitches]")!;
  cloth.replaceChildren();

  const parts: { points: string[]; under: SVGPathElement; over: SVGPathElement; start: number; length: number }[] = [];
  const add = (points: string[], start: number, length: number) => {
    const [under, over] = [DARK_GOLD, GOLD].map((colour, i) => {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("stroke", colour);
      path.setAttribute("stroke-width", i ? "1.5" : "2.7");
      cloth.append(path);
      return path;
    });
    parts.push({ points, under, over, start, length });
  };

  const disc = SUN_RING - 8;
  add(
    satin(-disc, disc, (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * disc, -Math.PI / 5),
    CENTRE.start,
    CENTRE.length,
  );
  // Each ray is a long point with a shorter one on either side. They open clockwise from the left,
  // where the seam comes in.
  const base = SUN_RING + 8;
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI + (i * Math.PI) / 4;
    const start = RAYS.start + i * RAYS.apart;
    const taper = (wide: number) => (t: number) => wide * Math.min(1, 0.55 + t * 3) * (1 - t) ** 0.8 + 0.3;
    add(satin(base, SUN_SIZE, taper(6.8), angle), start, RAYS.length);
    for (const lean of [-0.25, 0.25])
      add(satin(base + 1, SUN_SIZE * 0.7, taper(3.5), angle + lean), start + 60, RAYS.length);
  }

  const place = (x: number, y: number) =>
    groups.forEach((group) => group.setAttribute("transform", `translate(${x} ${y})`));

  /** Draws the sun as it looks `ms` in, or hides it. */
  const draw = (ms: number | null) => {
    groups.forEach((group) => (group.style.visibility = ms === null ? "hidden" : "visible"));
    if (ms === null) return;
    for (const { points, under, over, start, length } of parts) {
      const sewn = easeOut(clamp((ms - start) / length));
      const count = Math.round(points.length * sewn);
      const d = count > 1 ? `M${points.slice(0, count).join("L")}` : "";
      under.setAttribute("d", d);
      over.setAttribute("d", d);
      // Fresh stitches catch the light, then settle to gold.
      const light = 1 - easeInOut(clamp((ms - start - length * 0.6) / 1100));
      over.style.stroke = light > 0 ? `color-mix(in oklab, ${FRESH} ${Math.round(light * 85)}%, ${GOLD})` : GOLD;
    }
    const swell = easeOut(clamp((ms - GLOW.start) / (GLOW.swell + GLOW.fade * 0.6)));
    const fade = easeInOut(clamp((ms - GLOW.start - GLOW.swell) / GLOW.fade));
    glow.setAttribute("transform", `scale(${50 + 190 * swell})`);
    glow.style.opacity = `${easeInOut(clamp((ms - GLOW.start) / GLOW.swell)) * (1 - fade)}`;
  };

  return { place, draw };
}
