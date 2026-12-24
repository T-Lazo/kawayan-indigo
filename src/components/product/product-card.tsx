import Image from "next/image";
import Link from "next/link";
import { formatPrice, photoStyle, type Product } from "@/lib/products";

/** Shop card: the photo stays clean; name, meaning and price sit underneath it. */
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

  return (
    <Link href={`/products/${product.handle}`} className={`group block ${className}`}>
      <div className="product-photo relative aspect-[4/5] overflow-hidden bg-night-2">
        <Image
          src={card.src}
          alt={card.alt}
          fill
          sizes={sizes}
          style={photoStyle(card)}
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
      <div className="flex items-start justify-between gap-6 pt-4">
        <div>
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold uppercase">{product.name}</h2>
          <p className="mt-1.5 font-label text-sm font-semibold text-thread">{product.meaning.language}</p>
          <p className="mt-0.5 text-base leading-snug">{product.meaning.gloss}</p>
        </div>
        <p className="font-display text-4xl leading-[1.2] font-extrabold">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
