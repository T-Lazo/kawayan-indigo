export type Milestone = {
  date: string;
  title: string;
  text: string;
  /** The Instagram post it comes from. */
  href: string;
};

const post = (path: string) => `https://www.instagram.com/kawayan.indigo/${path}/`;

/** Shows, releases and projects, oldest first. Each one is backed by its linked post. */
export const milestones: Milestone[] = [
  {
    date: "March 2025",
    title: "Orders open",
    text: "Franz started taking orders through Instagram, with every pair measured to fit and sewn by him alone.",
    href: post("p/DHCe_hfomI_"),
  },
  {
    date: "September 2025",
    title: "A sold-out show",
    text: "He showed his work at The Fumbally for Dublin Independent Fashion Week. Every ticket sold.",
    href: post("p/DO4Ljg-CKw3"),
  },
  {
    date: "Autumn 2025",
    title: "Three looks at IMMA",
    text: "His jeans were part of the fashion week closing ceremony at the Irish Museum of Modern Art. One look was made from offcuts, to highlight textile waste.",
    href: post("p/DPhLLjJiGde"),
  },
  {
    date: "January 2026",
    title: "Haligi-01",
    text: "The online shop opened with Haligi-01, made from 20oz deadstock Japanese selvedge.",
    href: post("p/DTinOExiFOG"),
  },
  {
    date: "August 2026",
    title: "Jeans for school supplies",
    text: "He made a limited run for Pamana Collective's Rekindling Tradition exhibition, pledging all earnings to school supplies for children in the Philippines.",
    href: post("reel/DcbetLbI4kS"),
  },
  {
    date: "September 2026",
    title: "Common Thread",
    text: "Back at Dublin Independent Fashion Week, he took part in the Common Thread showroom and runway at the Chocolate Factory.",
    href: post("p/Dc9AKMgReRQ"),
  },
  {
    date: "November 2026",
    title: "Binakol",
    text: "Binakol was released, lined with fabric hand-woven by Ilokano and Itneg communities in the Philippines.",
    href: post("p/DgGf6d7iD1P"),
  },
];
