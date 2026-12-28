/**
 * What the site says until something else is filled in under "Website texts" in Shopify. An empty field
 * there falls back to the line here.
 */
export const writtenTexts = {
  headline: ["Denim made", "to measure"],
  intro: "Raw selvedge denim, sewn to your size.",
  /** Only shown where there is room, on wider screens. */
  introExtra: "Every pair is named after something from the Philippines.",
  /** The moving banner. Names and prices are added after these. */
  banner: [
    "All jeans are made to order",
    "2–4 weeks to make",
    "1–3 working days to deliver in Ireland",
    "Shown at Common Thread, Dublin Independent Fashion Week 2026",
    "Three looks at IMMA, autumn 2025",
    "Sold-out show, Dublin Independent Fashion Week 2025",
  ],
  /** How it's done. */
  steps: [
    {
      title: "Your measurements",
      text: "Waist, inseam and fit, picked on the product page when you order.",
    },
    {
      title: "Copper and thread",
      text: "Copper rivets and gold contrast stitching on raw selvedge denim.",
    },
    {
      title: "Sewn for you",
      text: "Your pair takes 2–4 weeks to make, then 1–3 working days to reach you in Ireland.",
    },
  ],
  about: {
    intro:
      "Franz is a Filipino designer based in Dublin. Self-taught, his work focuses on timeless silhouettes with his own personal flair.",
    goal: "Build long-term brand loyalty through transparency, hands-on production, and a direct connection between the maker and the wearer. Every pair is customised with the customer's own name stamped on its leather tag.",
  },
  /** Under Add to bag, taken from the store policies. Update them together with `faq.ts`. */
  terms: [
    "Made for you in 2–4 weeks, then 1–3 working days to arrive.",
    "Ships within Ireland only.",
    "Cancel within 24 hours if work hasn't started. No returns after that, unless there's a defect.",
  ],
};
