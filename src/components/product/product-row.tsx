import Image from "next/image";
import Link from "next/link";
import { formatPrice, photoStyle, type Product } from "@/lib/products";

/** Too long for the narrow cards on tablets at the usual size. */
const hasLongWord = (name: string) => name.split(/[\s-]/).some((word) => word.length > 7);

/** The styles in small cards, with their prices, for the home page. */
export function ProductRow({ products }: { products: Product[] }) {
  return (
    <section aria-label="Jeans" className="py-12 md:py-16">
      <ul data-seam="row" className="mx-auto grid max-w-[1440px] gap-3 px-5 md:grid-cols-2 md:gap-6 md:px-12">
        {products.map((product) => (
          <li key={product.handle} className="min-w-0">
            <Link
              href={`/products/${product.handle}`}
              className="group flex h-full items-center gap-5 border border-rule pr-5 hover:border-bone md:gap-8 md:pr-8"
            >
              <div className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden bg-night-2 md:w-44">
                <Image
                  src={product.card.src}
                  alt={product.card.alt}
                  fill
                  sizes="(min-width: 768px) 176px, 112px"
                  style={photoStyle(product.card)}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div className={hasLongWord(product.name) ? "max-w-full" : ""}>
                  <h2
                    className={`font-display text-4xl leading-[0.95] font-extrabold uppercase lg:text-5xl ${
                      hasLongWord(product.name) ? "md:max-lg:text-2xl" : ""
                    }`}
                  >
                    {product.name}
                  </h2>
                  {product.weight && (
                    <p className="mt-2 font-label text-[15px] leading-snug text-muted">{product.weight}</p>
                  )}
                </div>
                <div className="flex items-baseline gap-4 md:block md:text-right">
                  <p className="font-display text-3xl leading-none font-extrabold lg:text-4xl">
                    {formatPrice(product.price)}
                  </p>
                  <p
                    className={`font-label text-[15px] leading-snug md:mt-2 ${
                      product.available ? "text-muted" : "font-semibold"
                    }`}
                  >
                    {product.available ? "Made to order" : "Sold out"}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
