import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/lib/site";

export type Policy = { slug: string; title: string; label: string; updated?: string };

/** Policy text lives in `src/content/policies/<slug>.md`, carried over from the current store. */
export const policies: Policy[] = [
  { slug: "shipping-policy", title: "Shipping policy", label: "Shipping" },
  { slug: "refund-policy", title: "Refund policy", label: "Refunds" },
  { slug: "privacy-policy", title: "Privacy policy", label: "Privacy", updated: "15 December 2026" },
  { slug: "terms-of-service", title: "Terms of service", label: "Terms of service" },
  { slug: "contact-information", title: "Contact information", label: "Contact information" },
];

export const getPolicy = (slug: string) => policies.find((p) => p.slug === slug);

/**
 * Reads a policy's Markdown and fills in `{{email}}` and `{{phone}}`. A line that needs a detail
 * which isn't configured is dropped, and a missing email in a sentence points to the contact page.
 */
export async function getPolicyBody(slug: string) {
  "use cache";
  const raw = await readFile(path.join(process.cwd(), "src/content/policies", `${slug}.md`), "utf8");
  const email = site.email ? `[${site.email}](mailto:${site.email})` : "[our contact page](/contact)";
  const phone = site.phone ? `[${site.phone}](tel:${site.phone.replace(/\s/g, "")})` : "";

  return raw
    .split("\n")
    .filter((line) => !(line.includes("{{phone}}") && !phone))
    .filter((line) => !(line.trim() === "{{email}}" && !site.email))
    .join("\n")
    .replaceAll("{{email}}", email)
    .replaceAll("{{phone}}", phone);
}
