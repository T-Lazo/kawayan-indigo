import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { getProducts } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Shop",
  description: "Raw selvedge jeans, made to order in your size.",
};

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-6 pb-16 md:px-12 md:pt-8 min-[68.75rem]:grid min-[68.75rem]:grid-cols-[auto_1fr] min-[68.75rem]:gap-14">
      <div className="flex items-end justify-between gap-6 min-[68.75rem]:block">
        <h1 className="font-display text-6xl leading-[0.88] font-black uppercase md:text-7xl min-[68.75rem]:text-8xl">
          Shop
        </h1>
        <p className="font-label text-[15px] text-muted min-[68.75rem]:mt-4">{products.length} styles, made to order</p>
      </div>
      {/* From tablets up, photo height follows the screen so names and prices show without scrolling. */}
      <div className="mt-5 grid gap-x-6 gap-y-12 md:mt-6 md:grid-cols-2 min-[68.75rem]:mt-0 min-[68.75rem]:flex min-[68.75rem]:justify-end">
        {products.map((product) => (
          <ProductCard
            key={product.handle}
            product={product}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="shop-card"
          />
        ))}
      </div>
    </div>
  );
}
