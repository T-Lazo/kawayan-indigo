/**
 * The styles we wrote up ourselves, with their photos and wording. They are used as they are until
 * Shopify is connected. After that anything filled in there comes first, and styles that exist only in
 * Shopify are added to these, see `catalogue.ts`.
 */

import type { CSSProperties } from "react";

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
  /** The handle in Shopify, when it isn't the same as ours. */
  shopifyHandle?: string;
  name: string;
  /** The denim in a few words, such as "15oz Japanese selvedge". */
  weight?: string;
  price: number;
  available: boolean;
  /** What the name means: its language, a short version for the shop page and a full one. */
  meaning?: { language?: string; gloss?: string; definition?: string };
  description: string[];
  /** The maker's own words about this style, and the post they come from. */
  quote?: { text: string; href?: string };
  options: {
    waist: number[];
    inseam: number[];
    /** Empty when there is no choice of fit to show. */
    fit: string[];
    /** Set only on styles that offer a custom stamped tag. */
    tagMaxLength?: number;
  };
  /** What the size guide says about this style. */
  sizing?: {
    fit: string[];
    shrinkage?: string;
    /** What the people in the photos wear, from the original listing. */
    models?: string[];
  };
  /** Shown on the shop page. */
  card: Photo;
  /** Product page gallery: the first photo runs full width, the rest sit in pairs. */
  images: Photo[];
};

const MIRRORED = new Set(["DSCF2926.jpg", "DSCF2657-1.jpg"]);

/** A photo from `public/photos`, with its pixel size. */
export const photo = (file: string, width: number, height: number, alt: string): Photo => ({
  src: `/photos/${file}`,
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
    quote: {
      text: "Perhaps my cleanest and proudest productions to date.",
      href: "https://www.instagram.com/kawayan.indigo/p/DgGf6d7iD1P/",
    },
    options: {
      waist: [30, 32, 34, 36, 38],
      inseam: [28, 29, 30, 31, 32],
      fit: ["Straight cut", "Wide leg"],
    },
    sizing: {
      fit: ["Mid to high rise, in a classic straight cut or a wider leg."],
      shrinkage: "Expect 1–3% shrinkage on the first wash.",
    },
    card: {
      ...photo("binakol-flat.jpg", 2496, 3120, "Binakol laid flat, front"),
    },
    images: [
      photo("DSCF4009.jpg", 2080, 3120, "Coin pocket with copper rivets and gold stitching"),
      photo("binakol-flat.jpg", 2496, 3120, "Binakol laid flat, front"),
      photo("DSCF4010.jpg", 2080, 3120, "Binakol laid flat, back, with the leather patch"),
      photo("DSCF4011.jpg", 2080, 3120, "Leather patch debossed with the carabao logo"),
      photo("DSCF4012.jpg", 2080, 3120, "Open button fly showing the woven binakol pocket bags"),
      photo("DSCF4013.jpg", 2080, 3120, "Binakol inside out: woven pocket bags and selvedge seams"),
    ],
  },
  {
    handle: "haligi-01",
    shopifyHandle: "k1indigo",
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
      inseam: [28, 29, 30, 31, 32],
      fit: ["Wide leg"],
      tagMaxLength: 10,
    },
    sizing: {
      fit: [
        "Fitted through the seat and waist, opening out to a generous wide leg.",
        "Go up one size for a looser seat.",
      ],
      shrinkage: "Expect 1–5% shrinkage on the first wash.",
      models: [
        "Hugo is 5'11 and wears waist 36, inseam 32. He usually wears a 34.",
        "Arden is 5'10 and wears waist 32, inseam 32, true to size.",
      ],
    },
    card: {
      ...photo("DSCF2926.jpg", 2080, 3697, "Haligi-01 worn by two models against a dark wall"),
      position: "50% 60%",
    },
    images: [
      { ...photo("DSCF2926.jpg", 2080, 3697, "Haligi-01 worn by two models against a dark wall"), position: "50% 100%" },
      { ...photo("DSCF2915-1.jpg", 2080, 3697, "Haligi-01, full length"), position: "50% 100%" },
      photo("haligi-01-front.jpg", 1536, 1920, "Haligi-01 laid flat, front, with the printed waistband lining"),
      photo("haligi-01-open-fly.jpg", 1536, 1920, "Haligi-01 with the button fly open, showing the crane-print lining"),
      photo("haligi-01-back.jpg", 1536, 1920, "Haligi-01 laid flat, back, with the leather patch"),
    ],
  },
];

/** The Lookbook on the home page. Filled in under "Website texts" in Shopify, the photos there replace these. */
export const lookbookPhotos = [
  photo("DSCF3152.jpg", 2080, 3698, "Kawayan Indigo jeans on the street"),
  photo("DSCF2932.jpg", 2080, 2600, "Two models in wide-leg jeans leaning against a dark wall"),
  photo("DSCF2506.jpg", 2080, 3698, "Wide-leg jeans worn outside a shopfront"),
  photo("DSCF2915-1.jpg", 2080, 3697, "Haligi-01 from the back and the front"),
  photo("street-sitting.jpg", 1600, 900, "Close-up of wide-leg jeans on two people sitting on a stone wall"),
  photo("DSCF2657-1.jpg", 2080, 3698, "Two people in wide-leg jeans walking past a brick building"),
  photo("DSCF2926.jpg", 2080, 3697, "Haligi-01 worn by two models against a dark wall"),
];

/** Beside the three steps of How it's done. Each has its own box in Shopify. */
export const stepPhotos = [
  photo("DSCF4011.jpg", 2080, 3120, "Leather patch debossed with the carabao logo"),
  photo("DSCF4009.jpg", 2080, 3120, "Coin pocket with copper rivets and gold stitching"),
  photo("DSCF4013.jpg", 2080, 3120, "Binakol inside out: woven pocket bags and selvedge seams"),
];

/** Cents show only when there are some: €149, but €149.50. */
export const formatPrice = (euros: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", trailingZeroDisplay: "stripIfInteger" }).format(
    euros,
  );
