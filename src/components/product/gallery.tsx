import Image from "next/image";
import type { Photo } from "@/lib/products";

/**
 * Swipeable row on phones; on wider screens the first photo runs full width and the rest sit in pairs.
 * A lone photo at the end also runs full width, so the grid never ends on an empty slot.
 */
export function Gallery({ images }: { images: Photo[] }) {
  const loneLast = (images.length - 1) % 2 === 1;

  return (
    <div
      role="region"
      aria-label="Product photos"
      tabIndex={0}
      className="flex snap-x snap-mandatory gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:grid md:grid-cols-2 md:overflow-visible"
    >
      {images.map((img, i) => {
        const wide = i === 0 || (loneLast && i === images.length - 1);
        return (
          <div
            key={img.src}
            className={`relative aspect-[4/5] w-[86vw] shrink-0 snap-start overflow-hidden bg-night-2 md:w-auto ${
              wide ? "md:col-span-2" : ""
            }`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              preload={i === 0}
              fetchPriority={i === 0 ? "high" : undefined}
              sizes={wide ? "(min-width: 768px) 55vw, 86vw" : "(min-width: 768px) 28vw, 86vw"}
              style={{ objectPosition: img.position }}
              className="object-cover"
            />
          </div>
        );
      })}
    </div>
  );
}
