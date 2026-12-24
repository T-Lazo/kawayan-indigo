"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Cross1Icon, HamburgerMenuIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { BagIcon } from "@/components/icons";

const primaryLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/#lookbook", label: "Lookbook" },
  { href: "/about", label: "About" },
];

const helpLinks = [
  { href: "/denim-care", label: "Denim Care" },
  { href: "/contact", label: "Contact" },
];

/**
 * Tells the header it's on the homepage. The address isn't known while an unlisted page, such as a
 * mistyped product, is built on request, so this sits in its own Suspense and the header starts solid.
 */
const OverHero = () => (usePathname() === "/" ? <span data-over-hero hidden /> : null);

/**
 * Sticky header. On the homepage it sits over the hero's top fade until the page scrolls,
 * then turns solid so links never sit on bare photography.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, setOpen: setCartOpen } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`[view-transition-name:site-header] sticky top-0 z-40 h-(--header-h) border-b border-rule bg-night transition-colors duration-300 ${
        scrolled ? "" : "has-data-over-hero:border-transparent has-data-over-hero:bg-transparent"
      }`}
    >
      <Suspense>
        <OverHero />
      </Suspense>
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-9">
        <nav aria-label="Main" className="hidden gap-7 text-[15px] font-semibold md:flex">
          {primaryLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>

        <Drawer.Root swipeDirection="left" open={menuOpen} onOpenChange={setMenuOpen}>
          <Drawer.Trigger
            aria-label="Open menu"
            className="press -ml-2 inline-flex size-11 [--press:0.88] items-center justify-center md:hidden"
          >
            <HamburgerMenuIcon width={22} height={22} />
          </Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop className="fixed inset-0 z-50 bg-black opacity-[calc(0.6*(1-var(--drawer-swipe-progress)))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
            <Drawer.Viewport className="fixed inset-0 z-50 flex items-stretch justify-start">
              <Drawer.Popup className="side-panel flex h-full w-[min(22rem,88vw)] flex-col border-r border-rule bg-night px-6 pt-5 pb-8 outline-none [transform:translateX(var(--drawer-swipe-movement-x))] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)]">
                <div className="flex items-center justify-between">
                  <Drawer.Title className="font-label text-sm text-muted">Menu</Drawer.Title>
                  <Drawer.Close
                    aria-label="Close menu"
                    className="press -mr-2 inline-flex size-11 [--press:0.88] items-center justify-center"
                  >
                    <Cross1Icon width={20} height={20} />
                  </Drawer.Close>
                </div>
                <nav aria-label="Mobile" className="mt-8 flex flex-col">
                  {[...primaryLinks, ...helpLinks].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="border-b border-rule py-4 font-display text-4xl font-extrabold uppercase"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>

        <Link href="/" aria-label="Kawayan Indigo, home" className="justify-self-center">
          <span className="logo-mark h-11 md:h-[54px]" aria-hidden />
        </Link>

        <div className="flex items-center justify-end gap-1 text-[15px] font-semibold md:gap-7">
          <Link href="/shop" className="inline-flex h-11 items-center px-2 md:hidden">
            Shop
          </Link>
          <nav aria-label="Help" className="hidden gap-7 md:flex">
            {helpLinks.map((link) => (
              <Link key={link.href} href={link.href} className="whitespace-nowrap hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            aria-label={count ? `Open bag, ${count} ${count === 1 ? "item" : "items"}` : "Open bag"}
            onClick={() => setCartOpen(true)}
            className="press relative -mr-2 inline-flex size-11 [--press:0.88] items-center justify-center"
          >
            <BagIcon />
            {count > 0 && (
              <span
                aria-hidden
                className="absolute top-1 right-0.5 grid min-w-[18px] place-items-center rounded-full bg-bone px-1 font-label text-[11px] leading-[18px] font-semibold text-night"
              >
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
