import Link from "next/link";
import { policies } from "@/lib/policies";
import { products } from "@/lib/products";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All jeans" },
      ...products.map((p) => ({ href: `/products/${p.handle}`, label: p.name })),
    ],
  },
  {
    title: "Kawayan Indigo",
    links: [
      { href: "/about", label: "About" },
      { href: "/denim-care", label: "Denim care" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Policies",
    links: policies.map((p) => ({ href: `/policies/${p.slug}`, label: p.label })),
  },
];

export async function SiteFooter() {
  "use cache";
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-16 pb-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-12">
        <div>
          <p className="max-w-[30ch] text-base text-muted">
            Raw selvedge denim, made to order. Named after the Philippines, built for years of wear.
          </p>
          <a
            href={site.instagram}
            className="mt-5 inline-block font-label text-[15px] font-semibold underline decoration-rule underline-offset-4 hover:decoration-bone"
          >
            Instagram
          </a>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-label text-sm font-semibold text-muted">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-base">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {/* Sized from the row's own width, so the name and drawing always span it exactly. */}
      <div className="mx-auto max-w-[1440px] px-5 md:px-12">
        <div className="@container border-t border-rule pt-10 pb-8 md:pt-14 md:pb-12">
          <div className="flex flex-col gap-[5cqw] md:flex-row md:items-center md:justify-between md:gap-0">
            <p className="font-display text-[15.4cqw] leading-[0.8] font-black whitespace-nowrap uppercase md:text-[11cqw]">
              Kawayan Indigo
            </p>
            <span className="carabao-mark w-full md:w-[27cqw]" aria-hidden />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] border-t border-rule px-5 py-6 font-label text-sm text-muted md:px-12">
        © {new Date().getFullYear()} Kawayan Indigo
      </div>
    </footer>
  );
}
