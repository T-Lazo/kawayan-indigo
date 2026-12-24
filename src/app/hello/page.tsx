import type { Metadata } from "next";
import { HeroTeaser } from "@/components/hero-teaser";

export const metadata: Metadata = {
  title: { absolute: "Kawayan Indigo" },
  robots: { index: false, follow: false },
};

/** Just the hero, filling the screen: no menu, no links, nothing to scroll. */
export default function Hello() {
  return <HeroTeaser />;
}
