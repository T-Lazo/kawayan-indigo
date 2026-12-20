import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop",
  description: "Raw selvedge jeans, made to order in your size.",
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-24 md:px-12 md:pt-16">
      <div className="flex items-end justify-between gap-6 border-b border-rule pb-6">
        <h1 className="font-display text-7xl leading-[0.88] font-black uppercase md:text-8xl">Shop</h1>
        <p className="font-label text-[15px] text-muted">
          {products.length} styles · made to order
        </p>
      </div>
      <div className="mt-10 grid gap-x-6 gap-y-16 md:grid-cols-2">
        {products.map((product) => (
          <ProductCard key={product.handle} product={product} sizes="(min-width: 768px) 50vw, 100vw" />
        ))}
      </div>
    </div>
  );
}
