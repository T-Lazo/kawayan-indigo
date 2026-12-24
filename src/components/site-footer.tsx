import Link from "next/link";
import { Newsletter } from "@/components/newsletter";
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
      { href: "/denim-care", label: "Denim Care" },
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
      <div className="mx-auto max-w-[1440px] px-5 pt-12 md:px-12 md:pt-14">
        <Newsletter />
      </div>
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-10 pb-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-12 md:pt-12 md:pb-14">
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
      {/* The name and drawing are pressed into the denim, like the leather patch on every pair. */}
      <div className="denim-cloth">
        <svg aria-hidden className="absolute size-0">
          <filter id="pressed" x="-2%" y="-8%" width="104%" height="120%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceAlpha" dy="1.5" result="lip" />
            <feFlood floodColor="#9db4ea" floodOpacity="0.75" />
            <feComposite in2="lip" operator="in" result="light" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" />
            <feOffset dy="4" result="depth" />
            <feFlood floodColor="#050a18" floodOpacity="0.9" />
            <feComposite in2="SourceAlpha" operator="in" />
            <feComposite in2="depth" operator="out" result="shade" />
            <feMerge>
              <feMergeNode in="light" />
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="shade" />
            </feMerge>
          </filter>
        </svg>
        <div className="mx-auto max-w-[1440px] px-5 md:px-12">
          {/* Sized from the row's own width, so the name and drawing always span it exactly. */}
          <div className="@container pt-12 pb-10 md:pt-16 md:pb-14">
            <div className="flex flex-col gap-[5cqw] text-[#14234a] [filter:url(#pressed)] md:flex-row md:items-center md:justify-between md:gap-0">
              <p className="font-display text-[15.4cqw] leading-[0.8] font-black whitespace-nowrap uppercase md:text-[11cqw]">
                Kawayan Indigo
              </p>
              <span className="carabao-mark w-full md:w-[27cqw]" aria-hidden />
            </div>
          </div>
          <p className="pb-6 font-label text-sm text-bone">© {new Date().getFullYear()} Kawayan Indigo</p>
        </div>
      </div>
    </footer>
  );
}
