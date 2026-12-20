/**
 * Mock catalogue, mirroring the live store until the commerce backend is connected.
 * Option values marked "placeholder" still need checking against the live product options.
 */

import type { CSSProperties } from "react";

const CDN = "https://cdn.shopify.com/s/files/1/0952/0431/1426/files";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position for cropped views. */
  position?: string;
  /** Mirrored on screen to choose which way a street shot faces. */
  flip?: boolean;
};

export type Product = {
  handle: string;
  name: string;
  weight: string;
  price: number;
  available: boolean;
  meaning: { language: string; gloss: string; definition: string };
  description: string[];
  options: {
    waist: number[];
    inseam: number[];
    fit: string[];
    tagMaxLetters: number;
  };
  /** Shown on the shop page. */
  card: Photo;
  /** Product page gallery: the first photo runs full width, the rest sit in pairs. */
  images: Photo[];
};

const MIRRORED = new Set(["DSCF2926.jpg", "DSCF2657-1_0242be4b-e1ef-4107-a771-f388d7b82167.jpg"]);

export const photo = (file: string, width: number, height: number, alt: string): Photo => ({
  src: `${CDN}/${file}`,
  width,
  height,
  alt,
  ...(MIRRORED.has(file) && { flip: true }),
});

/**
 * Inline style for a cropped photo. The mirror uses `transform`, which stacks with Tailwind's
 * `scale` utilities, so hover zooms don't undo it.
 */
export const photoStyle = (p: Photo): CSSProperties => ({
  objectPosition: p.position,
  transform: p.flip ? "scaleX(-1)" : undefined,
});

export const products: Product[] = [
  {
    handle: "binakol",
    name: "Binakol",
    weight: "15oz Japanese selvedge",
    price: 149,
    available: true,
    meaning: {
      language: "Ilocano · a weave",
      gloss: "Once believed to keep bad spirits away.",
      definition:
        "A woven pattern from the Ilocos region whose dizzying optical effect was believed to ward off bad spirits.",
    },
    description: [
      "15oz Japanese selvedge denim, lined with hand-woven fabric from the Ilokano and Itneg communities in the Philippines.",
      "Mid to high rise, in a classic straight cut or a wider leg on request.",
      "Custom leather tag with the logo. Raw denim: expect 1–3% shrinkage on the first wash.",
    ],
    options: {
      waist: [28, 29, 30, 31, 32, 33, 34, 36, 38], // placeholder
      inseam: [30, 32, 34], // placeholder
      fit: ["Straight", "Wide leg"],
      tagMaxLetters: 10, // placeholder: the live store sets no limit
    },
    card: {
      ...photo("DSCF2657-1_0242be4b-e1ef-4107-a771-f388d7b82167.jpg", 3375, 6000, "Two people walking past a brick building in Binakol"),
      position: "35% 50%",
    },
    images: [
      photo("DSCF2506.jpg", 3081, 5477, "Binakol worn outside a shopfront"),
      photo("DSCF4009.jpg", 2080, 3120, "Coin pocket with copper rivets and gold stitching"),
      photo("DSCF4011.jpg", 2080, 3120, "Leather patch debossed with the carabao logo"),
      photo("DSCF4007.jpg", 2080, 3120, "Binakol laid flat, front"),
      photo("DSCF4010.jpg", 2080, 3120, "Binakol laid flat, back, with the leather patch"),
      photo("DSCF4012.jpg", 2080, 3120, "Open button fly showing the woven binakol pocket bags"),
      photo("DSCF4013.jpg", 2080, 3120, "Binakol inside out: woven pocket bags and selvedge seams"),
    ],
  },
  {
    handle: "haligi-01",
    name: "Haligi-01",
    weight: "20oz indigo selvedge",
    price: 200,
    available: false,
    meaning: {
      language: "Tagalog · a pillar",
      gloss: "The main post that holds up a house.",
      definition: "The haligi is the main post that holds up a house.",
    },
    description: [
      "Wide-leg 20oz indigo selvedge jeans, dyed with natural indigo (expect dye transfer).",
      "Cotton-lined waistband and back yoke, mule-ear front pockets, and a one-piece button fly with hand-sewn keyholes.",
      "Fitted through the seat and waist, opening out to a generous wide leg. Go up one size for a looser seat.",
      "Every pair comes with a full-grain, vegetable-tanned leather tag stamped with your name.",
      "Made with a 32 inch inseam; shorter on request. Raw denim: expect 1–5% shrinkage on the first wash.",
    ],
    options: {
      waist: [30, 32, 34, 36, 38],
      inseam: [32],
      fit: ["Wide leg"],
      tagMaxLetters: 10, // placeholder: the live store sets no limit
    },
    card: {
      ...photo("DSCF2926.jpg", 3506, 6232, "Haligi-01 worn by two models against a dark wall"),
      position: "50% 60%",
    },
    images: [
      { ...photo("DSCF2926.jpg", 3506, 6232, "Haligi-01 worn by two models against a dark wall"), position: "50% 100%" },
      { ...photo("DSCF2915-1.jpg", 3506, 6232, "Haligi-01, full length"), position: "50% 100%" },
      photo("dji_mimo_20251229_175922_266_1767031639897_photo.jpg", 1536, 1920, "Haligi-01 laid flat, front, with the printed waistband lining"),
      photo("dji_mimo_20251229_175758_264_1767031736869_photo.jpg", 1536, 1920, "Haligi-01 with the button fly open, showing the crane-print lining"),
      photo("dji_mimo_20251229_180206_267_1767031637577_photo.jpg", 1536, 1920, "Haligi-01 laid flat, back, with the leather patch"),
    ],
  },
];

export const getProduct = (handle: string) => products.find((p) => p.handle === handle);

export const formatPrice = (euros: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(euros);
