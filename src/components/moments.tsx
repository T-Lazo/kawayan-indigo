import { InstagramLogoIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import { type Photo, photo, photoStyle } from "@/lib/products";

/** A photo, with the ID of the Instagram post it comes from and what to call it in that link. */
type Moment = Photo & { post: string; name: string };

const imma: Moment[] = [
  {
    ...photo(
      "moments/imma-look-1-front.jpg",
      1440,
      1920,
      "Wide-leg indigo jeans worn in front of stained glass windows",
    ),
    post: "DPhGpY8iDK3",
    name: "the indigo jeans at IMMA",
  },
  {
    ...photo(
      "moments/imma-look-3-offcuts.jpg",
      1440,
      1920,
      "Jeans covered in strips of leftover denim, with a denim jacket",
    ),
    position: "70% 50%",
    post: "DPhLLjJiGde",
    name: "the offcut jeans at IMMA",
  },
  {
    ...photo("moments/imma-look-2-front.jpg", 1440, 1920, "Black wide-leg jeans worn with a striped scarf"),
    post: "DPhJG_RiM_2",
    name: "the black jeans at IMMA",
  },
];

/** Opposite corners curve, so each gap between two looks reads as one long S. */
const immaCurves = ["rounded-br-curve", "rounded-tl-curve rounded-br-curve", "rounded-tl-curve"];

const commonThread: Moment = {
  ...photo("moments/common-thread-group.jpg", 2800, 1866, "Five models standing in a row at Common Thread"),
  position: "60% 50%",
  post: "DdL2DUGDL9z",
  name: "Common Thread",
};

const reading: Moment = {
  ...photo(
    "moments/read-a-good-book.jpg",
    1440,
    1920,
    "Someone reading a book on denim, feet up beside a sewing machine",
  ),
  post: "DOwAlSaCB_D",
  name: "Read a good book",
};

/** A photo with a small link to the post it comes from, kept in a corner that isn't curved. */
function Shot({
  moment,
  sizes,
  className,
  linkCorner = "right-0 bottom-0 md:right-1 md:bottom-1",
}: {
  moment: Moment;
  sizes: string;
  className: string;
  linkCorner?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-night-2 ${className}`}>
      <Image src={moment.src} alt={moment.alt} fill sizes={sizes} style={photoStyle(moment)} className="object-cover" />
      {/* The link is a full 44px to tap, though only the small badge inside it shows. */}
      <a
        href={`https://www.instagram.com/p/${moment.post}/`}
        aria-label={`See ${moment.name} on Instagram`}
        className={`press group absolute grid size-11 [--press:0.88] place-items-center rounded-xl focus-visible:-outline-offset-4 ${linkCorner}`}
      >
        <span className="grid size-7 place-items-center rounded-lg bg-night/70 text-bone group-hover:bg-bone group-hover:text-night">
          <InstagramLogoIcon width={16} height={16} />
        </span>
      </a>
    </div>
  );
}

function Caption({ title, date, credit }: { title: string; date: string; credit?: string }) {
  return (
    <figcaption className="sticky left-0 w-max pt-4 md:static md:w-auto md:pt-5">
      <h3 className="font-display text-[28px] leading-none font-extrabold uppercase">{title}</h3>
      <p className="mt-2 text-[17px] leading-snug text-muted">
        {date}
        {credit && <span className="block">{credit}</span>}
      </p>
    </figcaption>
  );
}

/** Shows and other good moments, with the photographers credited. */
export function Moments({ title }: { title: string }) {
  return (
    <section aria-labelledby="moments-title" className="py-12 md:py-24">
      <div className="mx-auto max-w-[1440px] md:px-12">
        <h2
          id="moments-title"
          className="section-title px-5 font-display text-5xl leading-[0.95] font-extrabold wrap-break-word uppercase md:px-0 md:text-7xl"
        >
          {title}
        </h2>

        {/* Phones get one row to swipe, with every photo the same height. */}
        <div className="mt-7 flex snap-x scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] md:mt-10 md:block md:overflow-visible md:px-0">
          <figure className="shrink-0">
            <div data-seam="looks" className="flex gap-2 md:grid md:grid-cols-3 md:gap-3">
              {imma.map((look, i) => (
                <Shot
                  key={look.src}
                  moment={look}
                  sizes="(min-width: 768px) 33vw, 54vw"
                  className={`aspect-[3/4] w-[54vw] shrink-0 snap-start md:w-auto ${immaCurves[i]}`}
                  linkCorner="top-0 right-0 md:top-1 md:right-1"
                />
              ))}
            </div>
            <Caption title="Irish Museum of Modern Art" date="Autumn 2025" credit="Photos: Steve Gallagher" />
          </figure>

          {/* Both figures share the same rows, so the photos match in height and the captions line up. */}
          <div data-seam="pair" className="contents md:mt-14 md:grid md:grid-cols-3 md:gap-x-3">
            <figure className="shrink-0 md:col-span-2 md:row-span-2 md:grid md:grid-rows-subgrid">
              <Shot
                moment={commonThread}
                sizes="(min-width: 768px) 66vw, 108vw"
                className="rounded-tr-curve rounded-bl-curve h-[72vw] w-[88vw] snap-start md:h-auto md:w-auto"
              />
              <Caption title="Common Thread" date="September 2026" credit="Photo: @gyorgzz" />
            </figure>
            <figure className="shrink-0 md:row-span-2 md:grid md:grid-rows-subgrid">
              <Shot
                moment={reading}
                sizes="(min-width: 768px) 33vw, 54vw"
                className="rounded-tr-curve rounded-bl-curve aspect-[3/4] w-[54vw] snap-end md:w-auto"
              />
              <Caption title="Read a good book" date="September 2025" />
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
