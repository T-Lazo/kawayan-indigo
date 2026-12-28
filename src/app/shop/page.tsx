import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { getProducts } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Shop",
  description: "Raw selvedge jeans, made to order in your size.",
};

export default async function ShopPage() {
  const products = await getProducts();
  // Two pairs fit beside the title. More than that go in a grid.
  const onOneRow = products.length < 3;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-6 pb-16 md:px-12 md:pt-8 min-[68.75rem]:grid min-[68.75rem]:grid-cols-[auto_1fr] min-[68.75rem]:gap-14">
      <div className="flex items-end justify-between gap-6 min-[68.75rem]:flex-col min-[68.75rem]:items-start min-[68.75rem]:justify-start min-[68.75rem]:gap-0">
        <h1 className="font-display text-6xl leading-[0.88] font-black uppercase md:text-7xl min-[68.75rem]:text-8xl">
          Shop
        </h1>
        <p className="font-label text-[15px] text-muted min-[68.75rem]:mt-4">
          {products.length === 1 ? "1 style" : `${products.length} styles`}, made to order
        </p>
        <div aria-hidden className="bamboo">
          <div className="bamboo-tip" />
          <div className="bamboo-top" />
          <div className="bamboo-cane" />
          <div className="bamboo-foot" />
        </div>
      </div>
      {products.length === 0 && (
        <p className="mt-6 text-xl md:mt-8">Nothing is for sale right now. New jeans will show up here.</p>
      )}
      {/* From tablets up, photo height follows the screen so names and prices show without scrolling. */}
      <div
        className={`mt-5 grid gap-x-6 gap-y-12 md:mt-6 md:grid-cols-2 min-[68.75rem]:mt-0 ${
          onOneRow ? "min-[68.75rem]:flex min-[68.75rem]:justify-end" : "min-[68.75rem]:grid-cols-3"
        }`}
      >
        {products.map((product) => (
          <ProductCard
            key={product.handle}
            product={product}
            sizes={onOneRow ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1100px) 28vw, (min-width: 768px) 50vw, 100vw"}
            className={onOneRow ? "shop-card" : ""}
          />
        ))}
      </div>
    </div>
  );
}
