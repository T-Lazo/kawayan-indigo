export type Faq = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

/**
 * Short answers drawn from the store policies and care guide. Update them together. Questions added in
 * Shopify replace these, see `texts.ts`.
 */
export const faqs: Faq[] = [
  {
    question: "How long will my jeans take?",
    answer: "2–4 weeks to make, then 1–3 working days to reach you in Ireland.",
    link: { href: "/policies/shipping-policy", label: "Shipping policy" },
  },
  {
    question: "How do I choose my size?",
    answer:
      "Waists come in 30, 32, 34, 36 and 38, and inseams from 28 to 32. Pick both on the product page, where the size guide shows how to measure jeans you already own. If you're unsure, get in touch before you order.",
  },
  {
    question: "Do you ship outside Ireland?",
    answer: "Not at the moment. We ship within Ireland only.",
  },
  {
    question: "Can I cancel or return my order?",
    answer:
      "You can cancel within 24 hours if work hasn't started. Every pair is made for you, so returns aren't accepted once production begins.",
    link: { href: "/policies/refund-policy", label: "Refund policy" },
  },
  {
    question: "What if my jeans arrive with a defect?",
    answer: "We'll remake them, or offer a partial or full refund where appropriate.",
  },
  {
    question: "How do I wash raw denim?",
    answer:
      "As rarely as you can, inside out and in cold water, then leave it to air dry. On the first wash, expect Binakol to shrink 1–3% and Haligi-01 1–5%.",
    link: { href: "/denim-care", label: "Denim care guide" },
  },
];
