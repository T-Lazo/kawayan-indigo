import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { ProductCard } from "@/components/product/product-card";
import { getProducts } from "@/lib/catalogue";
import { formatPrice, type Product } from "@/lib/products";
import { site } from "@/lib/site";
import { getTexts } from "@/lib/texts";

/** Styles added to Shopify later get their page the first time someone opens it. */
export async function generateStaticParams() {
  const handles = (await getProducts()).map((p) => ({ handle: p.handle }));
  // The build needs at least one page to try, even while nothing is for sale.
  return handles.length ? handles : [{ handle: "none" }];
}

/** Handles made in Shopify can have accents, which arrive here encoded. */
const findProduct = (all: Product[], handle: string) =>
  all.find((p) => p.handle === handle || encodeURIComponent(p.handle) === handle);

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const product = findProduct(await getProducts(), handle);
  if (!product) return {};
  const [lead] = product.images;
  const { weight } = product;
  const cloth = !weight ? "Raw denim jeans" : /denim/i.test(weight) ? `${weight} jeans` : `${weight} raw denim jeans`;
  return {
    title: product.name,
    description: `${cloth}, ${formatPrice(product.price)}, made to order. ${product.meaning?.definition ?? product.meaning?.gloss ?? product.description[0] ?? ""}`.trim(),
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: { images: [{ url: lead.src, width: lead.width, height: lead.height, alt: lead.alt }] },
  };
}

/** Params are read inside Suspense so every product link shares one prefetched shell. */
export default function ProductPage({ params }: PageProps<"/products/[handle]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-[1440px] md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-12 md:pt-10 lg:gap-16">
      <div className="aspect-[4/5] bg-night-2" />
      <div className="space-y-5 px-5 pt-8 md:px-0 md:pt-0">
        <div className="h-4 w-32 bg-night-2" />
        <div className="h-20 w-3/4 bg-night-2" />
        <div className="h-12 w-full bg-night-2" />
      </div>
    </div>
  );
}

async function ProductView({ params }: { params: PageProps<"/products/[handle]">["params"] }) {
  const { handle } = await params;
  const [all, { terms, titles }] = await Promise.all([getProducts(), getTexts()]);
  const product = findProduct(all, handle);
  if (!product) notFound();

  const meaning = product.meaning?.definition ?? product.meaning?.gloss;
  const others = all.filter((p) => p.handle !== product.handle).slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description.join(" "),
    image: product.images.map((img) => new URL(img.src, site.url).href),
    brand: { "@type": "Brand", name: "Kawayan Indigo" },
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: "EUR",
      availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/products/${product.handle}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-[1440px] md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-12 md:pt-10 lg:gap-16">
        <Gallery images={product.images} name={`photo-${product.handle}`} />

        <div className="px-5 pt-8 pb-16 md:px-0 md:pt-0">
          <div className="md:sticky md:top-[calc(var(--header-h)+32px)]">
            <nav aria-label="Breadcrumb" className="font-label text-sm text-muted">
              <Link href="/shop" className="hover:text-bone">
                Shop
              </Link>{" "}
              / <span aria-current="page">{product.name}</span>
            </nav>
            <p className="mt-4 font-label text-[15px] text-muted">
              {product.weight && `${product.weight} · `}
              {product.available ? "Made to order" : "Sold out"}
            </p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-rule pb-6">
              <h1
                className={`font-display text-[clamp(3.5rem,17vw,4.5rem)] leading-[0.88] font-black uppercase lg:text-8xl ${
                  product.name.length > 10 ? "min-w-0 text-balance wrap-break-word" : "whitespace-nowrap"
                }`}
              >
                {product.name}
              </h1>
              <p className="font-display text-4xl leading-none font-extrabold lg:text-5xl">{formatPrice(product.price)}</p>
            </div>
            {product.meaning && (
              <div className="mt-5">
                {product.meaning.language && (
                  <p className="font-label text-[17px] font-semibold text-bone">{product.meaning.language}</p>
                )}
                {meaning && <p className="mt-1.5 max-w-[42ch] text-xl leading-snug">{meaning}</p>}
              </div>
            )}

            <BuyBox product={product} terms={terms} />

            <div className="mt-10 border-t border-rule pt-6">
              <h2 className="font-label text-[15px] font-semibold">Details</h2>
              {product.description.length > 0 && (
                <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-[#ddd8c8]">
                  {product.description.map((line) => (
                    <li key={line} className="flex gap-3">
                      <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-thread" />
                      {line}
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/denim-care"
                className="mt-5 inline-block font-label text-[15px] font-semibold underline decoration-rule underline-offset-4 hover:decoration-bone"
              >
                How to care for raw denim
              </Link>
            </div>
          </div>
        </div>
      </div>

      {product.quote && (
        <figure className="mx-auto max-w-[1440px] px-5 pb-16 md:px-12 md:py-24">
          <blockquote className="max-w-[20ch] font-display text-[clamp(3rem,7vw,6rem)] leading-[0.92] font-black text-balance uppercase">
            “{product.quote.text}”
          </blockquote>
          <figcaption className="mt-6 font-label text-[15px] text-muted">
            Franz, founder and designer
            {product.quote.href && (
              <>
                {" · "}
                <a
                  href={product.quote.href}
                  className="font-semibold text-bone underline decoration-rule underline-offset-4 hover:decoration-bone"
                >
                  See the post
                </a>
              </>
            )}
          </figcaption>
        </figure>
      )}

      {others.length > 0 && (
        <section className="mx-auto max-w-[1440px] border-t border-rule px-5 pt-14 pb-24 md:px-12">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold wrap-break-word uppercase md:text-6xl">{titles.more}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {others.map((p) => (
              <ProductCard key={p.handle} product={p} sizes="(min-width: 768px) 50vw, 100vw" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
