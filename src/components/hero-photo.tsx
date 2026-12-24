import { getImageProps } from "next/image";

const ALT = "Stacked pairs of raw selvedge jeans showing gold pocket stitching";

/** Phones held upright only show the middle of the photo, so they load a smaller crop of it. */
const PHONE = "(max-width: 767px) and (max-aspect-ratio: 2/3)";

/** The home page photo, with a lighter version for phones. */
export function HeroPhoto() {
  const { props: wide } = getImageProps({
    src: "/photos/hero-denim.jpg",
    alt: ALT,
    width: 3840,
    height: 2560,
    quality: 90,
    sizes: "100vw",
    loading: "eager",
    fetchPriority: "high",
  });
  const { props: phone } = getImageProps({
    src: "/photos/hero-denim-phone.jpg",
    alt: ALT,
    width: 1920,
    height: 2560,
    quality: 60,
    // Smaller than it's shown, on purpose: the photo is dark, and this keeps the first load quick.
    sizes: "52vw",
  });

  return (
    <picture>
      <source media={PHONE} srcSet={phone.srcSet} sizes={phone.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img
        {...wide}
        className="absolute inset-0 size-full object-cover object-[50%_40%]"
      />
    </picture>
  );
}
