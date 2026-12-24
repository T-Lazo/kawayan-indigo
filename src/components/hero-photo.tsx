"use client";

import { getImageProps } from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";

const ALT = "Stacked pairs of raw selvedge jeans showing gold pocket stitching";

/** Phones held upright show one pocket up close, so they load just that part of the photo. */
const PHONE = "(max-width: 767px) and (max-aspect-ratio: 3/4)";

/**
 * The gold mark on each back pocket, in the photo's own pixels (3840 × 2560). `cover` is a patch of
 * plain denim placed at `box`, and the thread is uncovered along `path`. Times are in seconds.
 */
export const marks = [
  {
    cover: "/photos/hero-stitch-1.webp",
    box: [1414, 956, 613, 421],
    threads: [
      {
        start: 0.25,
        duration: 2,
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
        path: "M2709 921L2840 871L3084 787L3184 745L3105 777L3080 793L3031 842L3006 880L2996 906L2994 920L2992 957L2996 991L3013 1063L3014 1088",
      },
      { start: 1.7, duration: 0.6, path: "M2879 1051L2907 1011L2919 999L2960 972L3285 844" },
    ],
  },
  {
    cover: "/photos/hero-stitch-3.webp",
    box: [643, 1398, 487, 573],
    threads: [
      {
        start: 0.9,
        duration: 1.5,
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
        path: "M2053 1720L2172 1769L2446 1894L2526 1928L2472 1904L2456 1899L2385 1898L2333 1906L2300 1917L2259 1938L2223 1969L2128 2066L2075 2103L2062 2109L2036 2112L2010 2106L1985 2091L1963 2069L1958 2053L1956 2035L1959 2019L1971 1991L1993 1969L2020 1953L2051 1940L2088 1935L2118 1938L2148 1945L2225 1967L2271 1987L2515 2109",
      },
    ],
  },
];

/**
 * The home page photo. Once it has loaded, the gold mark on each pocket sews itself in, one time.
 * This is the real stitching in the photo: plain denim covers it, then clears along the thread.
 * Afterwards everything added fades away, which leaves just the photo.
 * Visitors who prefer reduced motion see the photo as it is.
 * `delay` and `pace` hold back and stretch the sewing. `children` are laid over the photo, moving with it.
 */
export function HeroPhoto({ delay = 0, pace = 1, children }: { delay?: number; pace?: number; children?: ReactNode }) {
  const img = useRef<HTMLImageElement>(null);
  const [sewing, setSewing] = useState(false);
  const timing = ({ start, duration }: { start: number; duration: number }) => ({
    animationDelay: `${delay + start * pace}s`,
    animationDuration: `${duration * pace}s`,
  });

  // The photo can finish loading before this code runs, in which case onLoad never fires.
  useEffect(() => {
    const el = img.current;
    if (!el?.complete) return;
    const frame = requestAnimationFrame(() => setSewing(true));
    return () => cancelAnimationFrame(frame);
  }, []);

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
        <picture>
          <source media={PHONE} srcSet={phone.srcSet} sizes={phone.sizes} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
          <img {...wide} ref={img} onLoad={() => setSewing(true)} className="hero-image" />
        </picture>
        <svg aria-hidden viewBox="0 0 3840 2560" className="hero-stitching">
          {marks.map(({ cover, box: [x, y, width, height], threads }, i) => (
            <g key={cover}>
              <mask id={`hero-thread-${i}`} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}>
                <rect x={x} y={y} width={width} height={height} fill="#fff" />
                {threads.map((thread) => (
                  <path
                    key={thread.path}
                    d={thread.path}
                    pathLength={1}
                    className="hero-thread"
                    style={timing(thread)}
                  />
                ))}
              </mask>
              <image href={cover} x={x} y={y} width={width} height={height} mask={`url(#hero-thread-${i})`} />
              {/* The clearest pocket gets a little extra gold while it is sewn, so the mark reads at a glance. */}
              {i === 0 && (
                <path d={threads[0].path} pathLength={1} className="hero-gold" style={timing(threads[0])} />
              )}
              {threads.map((thread) => (
                <path
                  key={thread.path}
                  d={thread.path}
                  pathLength={1}
                  className="hero-needle"
                  style={timing(thread)}
                />
              ))}
            </g>
          ))}
        </svg>
        {children}
      </div>
    </div>
  );
}
