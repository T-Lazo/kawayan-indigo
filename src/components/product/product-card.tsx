import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";

/** Shop card: the photo stays clean; name, meaning and price sit underneath it. */
export function ProductCard({ product, sizes }: { product: Product; sizes: string }) {
  const { card } = product;

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-night-2">
        <Image
          src={card.src}
          alt={card.alt}
          fill
          sizes={sizes}
          style={{ objectPosition: card.position }}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <span
          className={`absolute top-5 left-5 border-[1.5px] px-2.5 pt-1.5 pb-1 font-label text-[13px] leading-none font-semibold ${
            product.available ? "border-bone bg-night/70 text-bone" : "border-selvedge bg-selvedge text-white"
          }`}
        >
          {product.available ? "Made to order" : "Sold out"}
        </span>
      </div>
      <div className="flex items-start justify-between gap-6 pt-5">
        <div>
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold uppercase md:text-6xl">{product.name}</h2>
          <p className="mt-2.5 font-label text-sm font-semibold text-thread">{product.meaning.language}</p>
          <p className="mt-1 text-lg leading-snug">{product.meaning.gloss}</p>
        </div>
        <p className="font-display text-3xl leading-none font-extrabold md:text-4xl">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
