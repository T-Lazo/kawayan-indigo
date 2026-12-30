import Image from "next/image";
import Link from "next/link";
import { Fragment, ViewTransition } from "react";
import { formatPrice, photoStyle, type Product } from "@/lib/products";

/**
 * Shop card: the photo stays clean; name, meaning and price sit underneath it. The page it links to is
 * loaded ahead of time, so the photo can grow into the one there.
 */
export function ProductCard({
  product,
  sizes,
  className = "",
}: {
  product: Product;
  sizes: string;
  className?: string;
}) {
  const { card } = product;
  const language = product.meaning?.language;
  const line = product.meaning?.gloss ?? product.weight;

  return (
    <Link href={`/products/${product.handle}`} prefetch className={`group @container block ${className}`}>
      <div className="product-photo relative aspect-[4/5] overflow-hidden bg-night-2">
        <ViewTransition name={`photo-${product.handle}`} share="photo-grow" default="none">
          <div className="absolute inset-0 overflow-hidden">
            <Image
              src={card.src}
              alt={card.alt}
              fill
              sizes={sizes}
              style={photoStyle(card)}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </ViewTransition>
        <span
          className={`absolute top-5 left-5 border-[1.5px] px-2.5 pt-1.5 pb-1 font-label text-[13px] leading-none font-semibold ${
            product.available ? "border-bone bg-night/70 text-bone" : "border-selvedge bg-selvedge text-white"
          }`}
        >
          {product.available ? "Made to order" : "Sold out"}
        </span>
      </div>
      <div className="flex items-start justify-between gap-6 pt-4">
        <div className="min-w-0">
          {/* Smaller in narrow columns, so a long name doesn't run into the price. */}
          <h2 className="font-display text-[min(3rem,14.5cqw)] leading-[0.95] font-extrabold uppercase">
            {/* Short names with a hyphen, such as Haligi-01, stay on one line. */}
            {product.name.split(" ").map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                {word.includes("-") && word.length <= 10 ? <span className="whitespace-nowrap">{word}</span> : word}
              </Fragment>
            ))}
          </h2>
          {language && <p className="mt-1.5 font-label text-sm font-semibold text-thread">{language}</p>}
          {line && <p className={`text-base leading-snug ${language ? "mt-0.5" : "mt-1.5"}`}>{line}</p>}
        </div>
        <p className="font-display text-[min(2.25rem,11.5cqw)] leading-[1.2] font-extrabold">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
