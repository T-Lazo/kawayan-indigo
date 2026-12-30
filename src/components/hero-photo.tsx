"use client";

import { getImageProps } from "next/image";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

const ALT = "Stacked pairs of raw selvedge jeans showing gold pocket stitching";

/** Phones held upright show one pocket up close, so they load just that part of the photo. */
const PHONE = "(max-width: 767px) and (max-aspect-ratio: 3/4)";

/**
 * Tiny blurred copies of the two photos (72 × 48 and 52 × 95), shown until the real one is ready. They
 * were made with the covers below in place, so no gold mark shows early. Remake them if a photo changes.
 */
const BLUR =
  "data:image/webp;base64,UklGRjoCAABXRUJQVlA4IC4CAAAQEACdASpIADAAPhEIgkChBiN/bQQAQS0gF7ajP5W22HIhsatkC0zSwSTZnzUC44QV7/2CSZLaGJUaIDclL3ofQc/rApdxKXdPS+eijPkEi+fBs8j09ZQOLRDl0fbFxHrRlhVlxs+xeOfeBvI89/2Mrm5V5s2LsMCOsuNz4U/Q6wYWzq8N8m+gAAD+//7ypHSFKwhMvTODXo3uYQQddfZyA+2HekmvYynBmePx+abadULyNSBfFajkCMFAYWxlS0js9ZSlQO4jKZhydJ2vffZoegmMMeGpFztpyqXc93qBEkQzpy2gGZKBC9Wu5DpqCcA43Jl0gcp3Xtx4NsrAAZPS6/f+NKkn3ISgO1XeraS/8zfKtxwCFJol3Tyg0MwELQVChhix/kTzuTv2hviYMSCyYQlJkd1ElIswj8Zzz9WlrPgN/JMJIXU/Qg0URXsa4z9FI4Vr6yStxU4iOMfo+7RhAJ/n/S8G3Jt1frIUKwwEoEEhq5rW5zZ9nDfo2sCxjCdDPBCKWFThtLNfC6X0s/6CmWg1nTeOjpfhCZoA7drOoqaa4uH6qBkvpf+YiwFOvivOnEKunL+KmGiecRn6BTGPUfLxoOQVR5S+QJ815dYRF4Iq15ZMByztuf4ikPxkverZdfzecghUqgvru0wCyJzzpIzexSzPuGSm+ruQDq029PyhtkzbpNniHbOA2cr8C+XrIraLVau+wweQcwFjce2UC0gHL0GSN2WyW49AAAA=";
const PHONE_BLUR =
  "data:image/webp;base64,UklGRvIBAABXRUJQVlA4IOYBAADQEwCdASo0AF8APhUIg0EhBSslhwQAUS0gGhELLbFhTCP54Z+3+HvbhlBK8D80Rezp8kylfj9cT0WViVixDNy4BNQtswh8FTqLPMnKDCKwK/cs+Mzte9fu3f8Gqk4Ti8HbYQusDg6erBb3P53ZNh9SJORJXuVWpXairxUZMkHEj5UtAUZ2ZU3RjzmdL+E35p32bzDL+apTc4KAO3hgNyZQdBQ2WwnHwAD+//7cV2Q82S9kNBZFiyVHBIQULrTaRBvsyNLpBNeUrPpkWP5pQzfB7MixoUcdhz2i3LqRV+NoF4aFzH258YvFzr9pS7uPFk8C5Es4USzF4gC1xnG9RqVCjRdYe5sngHYEoeD1zf+gIGywZJbIyNAcBMPVj/GJZWSntSFuTzp5RycSk4MLKVgiyMZjLcfeXLxYvOnN00mEAm7eLCWJZMfxmvE+AFnVlQ9kABXtI7KD4GsWl9y5oZGyUc2r7Ko06SlYxT5NOlVgX9lQ12pGc/gcWte8lNQzjaKphOTUSrB3gCBQAzCwib6vULeNNlhSM2Kr4QYfPjEJCdXuRIdjCeo2LiUJjo0xhYYxNgd0xhnFWIHmLH3eP4HV621mwhGowB1t22wqXsFImdQF4K1qQ8gjh2/cLVebABfF9QgAAAA=";

/**
 * The gold mark on each back pocket, in the photo's own pixels (3840 × 2560). `cover` is a patch of
 * plain denim placed at `box`, and the thread is uncovered along `path`, which is `length` long. Times are
 * in seconds.
 */
export const marks = [
  {
    cover: "/photos/hero-stitch-1.webp",
    box: [1414, 956, 613, 421],
    threads: [
      {
        start: 0.25,
        duration: 2,
        length: 1821,
        path: "M1443 985L1573 1004L1757 1024L1858 1041L1949 1047L1884 1042L1851 1042L1784 1057L1741 1076L1707 1103L1685 1135L1669 1169L1645 1244L1631 1272L1614 1296L1580 1326L1554 1340L1526 1348L1512 1348L1483 1342L1469 1336L1459 1325L1453 1310L1449 1273L1456 1240L1473 1214L1495 1195L1523 1178L1555 1165L1584 1158L1614 1154L1674 1155L1873 1178L1998 1187",
      },
    ],
  },
  {
    cover: "/photos/hero-stitch-2.webp",
    box: [2681, 716, 633, 401],
    threads: [
      {
        start: 0.75,
        duration: 0.95,
        length: 949,
        path: "M2709 921L2840 871L3084 787L3184 745L3105 777L3080 793L3031 842L3006 880L2996 906L2994 920L2992 957L2996 991L3013 1063L3014 1088",
      },
      { start: 1.7, duration: 0.6, length: 464, path: "M2879 1051L2907 1011L2919 999L2960 972L3285 844" },
    ],
  },
  {
    cover: "/photos/hero-stitch-3.webp",
    box: [643, 1398, 487, 573],
    threads: [
      {
        start: 0.9,
        duration: 1.5,
        length: 1633,
        path: "M671 1785L798 1623L910 1489L955 1427L926 1467L918 1482L906 1532L904 1566L911 1612L926 1652L1002 1777L1018 1820L1020 1855L1013 1888L1006 1901L983 1927L957 1941L930 1941L916 1937L903 1929L878 1908L869 1895L863 1881L860 1865L859 1834L869 1790L883 1762L951 1668L1001 1606L1102 1488",
      },
    ],
  },
  {
    cover: "/photos/hero-stitch-4.webp",
    box: [1928, 1691, 626, 450],
    threads: [
      {
        start: 1.05,
        duration: 1.5,
        length: 1852,
        path: "M2053 1720L2172 1769L2446 1894L2526 1928L2472 1904L2456 1899L2385 1898L2333 1906L2300 1917L2259 1938L2223 1969L2128 2066L2075 2103L2062 2109L2036 2112L2010 2106L1985 2091L1963 2069L1958 2053L1956 2035L1959 2019L1971 1991L1993 1969L2020 1953L2051 1940L2088 1935L2118 1938L2148 1945L2225 1967L2271 1987L2515 2109",
      },
    ],
  },
];

/**
 * The glint that leads the thread: strokes that all end at its tip, as [length, width, opacity, color].
 * The long thin ones build up a tail that fades into the thread. The short wide ones are a soft glow
 * around a bright point, without the cost of a blur.
 */
const glint: [number, number, number, string][] = [
  [240, 2.5, 0.12, "#f2b850"],
  [195, 3, 0.13, "#f2b850"],
  [155, 3.5, 0.15, "#f2b850"],
  [118, 4, 0.17, "#f2b850"],
  [85, 4.5, 0.2, "#ffd98a"],
  [56, 5, 0.24, "#ffd98a"],
  [32, 5.5, 0.3, "#ffd98a"],
  [14, 6, 0.4, "#fff0c4"],
  [0.1, 46, 0.035, "#f2b850"],
  [0.1, 36, 0.045, "#f2b850"],
  [0.1, 27, 0.06, "#f2b850"],
  [0.1, 19, 0.09, "#ffd98a"],
  [0.1, 13, 0.15, "#ffd98a"],
  [0.1, 8, 0.95, "#fff0c4"],
];

/**
 * The home page photo. A blurred copy shows straight away, and the photo fades in over it once it is
 * ready. Then the gold mark on each pocket sews itself in, one time.
 * This is the real stitching in the photo: plain denim covers it, then clears along the thread.
 * Afterwards everything added fades away, which leaves just the photo.
 * Visitors who prefer reduced motion see the photo as it is.
 * `delay` and `pace` hold back and stretch the sewing. `blur` is off for a page that opens in the dark.
 * `children` are laid over the photo, moving with it.
 */
export function HeroPhoto({
  delay = 0,
  pace = 1,
  blur = true,
  children,
}: {
  delay?: number;
  pace?: number;
  blur?: boolean;
  children?: ReactNode;
}) {
  const img = useRef<HTMLImageElement>(null);
  const sharp = useRef<HTMLDivElement>(null);
  const [sewing, setSewing] = useState(false);
  const timing = ({ start, duration }: { start: number; duration: number }) => ({
    animationDelay: `${delay + start * pace}s`,
    animationDuration: `${duration * pace}s`,
  });

  /** Waits until the photo and its covers can be drawn at once, so the gold never shows before it is sewn. */
  const begin = useCallback(async () => {
    const covers = marks.map(({ cover }) => {
      const image = new Image();
      image.src = cover;
      return image;
    });
    // An image that can't be decoded early still gets drawn, only later.
    await Promise.allSettled([img.current, ...covers].map((image) => image?.decode()));
    // If this took so long that the photo is already showing, leave it as it is.
    if (blur && sharp.current && getComputedStyle(sharp.current).opacity !== "0") return;
    setSewing(true);
  }, [blur]);

  // The photo can finish loading before this code runs, in which case onLoad never fires.
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth) begin();
  }, [begin]);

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
    src: "/photos/hero-pocket-phone.jpg",
    alt: ALT,
    width: 1040,
    height: 1900,
    quality: 60,
    // Smaller than it's shown, on purpose: the photo is dark, and this keeps the first load quick.
    sizes: "52vw",
  });

  return (
    <div className="hero-photo absolute inset-0 overflow-hidden" data-sewing={sewing || undefined}>
      <div className="hero-scene">
        {blur && (
          <picture>
            <source media={PHONE} srcSet={PHONE_BLUR} />
            <img src={BLUR} alt="" decoding="sync" className="hero-image" />
          </picture>
        )}
        <div ref={sharp} className={blur ? "hero-sharp" : undefined}>
          <picture>
            <source media={PHONE} srcSet={phone.srcSet} sizes={phone.sizes} />
            {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
            <img {...wide} ref={img} onLoad={begin} className="hero-image" />
          </picture>
          <svg aria-hidden viewBox="0 0 3840 2560" className="hero-stitching">
            {marks.map(({ cover, box: [x, y, width, height], threads }, i) => (
              <g key={cover}>
                <mask id={`hero-thread-${i}`} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}>
                  <rect x={x} y={y} width={width} height={height} fill="#fff" />
                  {/*
                    Clearing the denim along the thread also clears part of any line it crosses. So what is
                    still to be sewn is covered again, and the thread that is already there stays clear.
                  */}
                  {["hero-thread", "hero-ahead", "hero-thread hero-sewn"].map((layer) =>
                    threads.map((thread) => (
                      <path
                        key={layer + thread.path}
                        d={thread.path}
                        pathLength={1}
                        className={layer}
                        style={timing(thread)}
                      />
                    )),
                  )}
                </mask>
                <image href={cover} x={x} y={y} width={width} height={height} mask={`url(#hero-thread-${i})`} />
                {/* The clearest pocket gets a little extra gold while it is sewn, so the mark reads at a glance. */}
                {i === 0 && (
                  <path d={threads[0].path} pathLength={1} className="hero-gold" style={timing(threads[0])} />
                )}
                {threads.map((thread) => (
                  <g key={thread.path} className={i === 0 ? "hero-needle" : "hero-needle hero-needle-dim"} style={timing(thread)}>
                    {glint.map(([length, width, opacity, color]) => (
                      <path
                        key={`${length} ${width}`}
                        d={thread.path}
                        pathLength={1}
                        className="hero-glint"
                        stroke={color}
                        strokeWidth={width}
                        opacity={opacity}
                        style={{ ...timing(thread), "--dash": `${length / thread.length}px` } as CSSProperties}
                      />
                    ))}
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </div>
        {children}
      </div>
    </div>
  );
}
