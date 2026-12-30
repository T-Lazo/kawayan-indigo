export type Milestone = {
  /** Puts them in order, such as 2025-03-01. Only the month and year are shown. */
  day: string;
  /** Shown instead of the month and year. */
  date?: string;
  title: string;
  text: string;
  /** The Instagram post it comes from. */
  href?: string;
};

/** "March 2025", for a day written as 2025-03-01. */
export const monthOf = (day: string) =>
  new Date(day).toLocaleDateString("en-IE", { month: "long", year: "numeric", timeZone: "UTC" });

const post = (path: string) => `https://www.instagram.com/kawayan.indigo/${path}/`;

/**
 * Shows, releases and projects, oldest first. Each one is backed by its linked post. Ones added in Shopify
 * replace these, see `texts.ts`.
 */
export const milestones: Milestone[] = [
  {
    day: "2025-03-01",
    title: "Orders open",
    text: "Franz started taking orders through Instagram, with every pair measured to fit and sewn by him alone.",
    href: post("p/DHCe_hfomI_"),
  },
  {
    day: "2025-09-01",
    title: "A sold-out show",
    text: "He showed his work at The Fumbally for Dublin Independent Fashion Week. Every ticket sold.",
    href: post("p/DO4Ljg-CKw3"),
  },
  {
    day: "2025-10-01",
    date: "Autumn 2025",
    title: "Three looks at IMMA",
    text: "His jeans were part of the fashion week closing ceremony at the Irish Museum of Modern Art. One look was made from offcuts, to highlight textile waste.",
    href: post("p/DPhLLjJiGde"),
  },
  {
    day: "2026-01-01",
    title: "Haligi-01",
    text: "The online shop opened with Haligi-01, made from 20oz deadstock Japanese selvedge.",
    href: post("p/DTinOExiFOG"),
  },
  {
    day: "2026-08-01",
    title: "Jeans for school supplies",
    text: "He made a limited run for Pamana Collective's Rekindling Tradition exhibition, pledging all earnings to school supplies for children in the Philippines.",
    href: post("reel/DcbetLbI4kS"),
  },
  {
    day: "2026-09-01",
    title: "Common Thread",
    text: "Back at Dublin Independent Fashion Week, he took part in the Common Thread showroom and runway at the Chocolate Factory.",
    href: post("p/Dc9AKMgReRQ"),
  },
  {
    day: "2026-11-01",
    title: "Binakol",
    text: "Binakol was released, lined with fabric hand-woven by Ilokano and Itneg communities in the Philippines.",
    href: post("p/DgGf6d7iD1P"),
  },
];
