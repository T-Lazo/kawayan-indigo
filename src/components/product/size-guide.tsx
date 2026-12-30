"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Cross1Icon } from "@radix-ui/react-icons";
import Link from "next/link";
import type { Product } from "@/lib/products";

/** Opens from the size buttons. It doesn't list finished measurements, because none are published yet. */
export function SizeGuide({ product }: { product: Product }) {
  const { sizing, name } = product;
  const fits = [...(sizing?.fit ?? []), sizing?.shrinkage].filter((line) => line !== undefined);

  return (
    <Drawer.Root swipeDirection="right">
      <Drawer.Trigger className="relative cursor-pointer text-bone underline decoration-muted underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3 hover:decoration-bone">
        Size guide
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black opacity-[calc(0.6*(1-var(--drawer-swipe-progress)))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-stretch justify-end">
          <Drawer.Popup className="side-panel flex h-full w-[min(30rem,94vw)] flex-col border-l border-rule bg-night outline-none [transform:translateX(var(--drawer-swipe-movement-x))] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)]">
            <div className="flex h-(--header-h) shrink-0 items-center justify-between border-b border-rule px-6">
              <Drawer.Title className="font-display text-3xl font-extrabold uppercase">Size guide</Drawer.Title>
              <Drawer.Close
                aria-label="Close size guide"
                className="press -mr-2 inline-flex size-11 [--press:0.88] cursor-pointer items-center justify-center"
              >
                <Cross1Icon width={20} height={20} />
              </Drawer.Close>
            </div>

            <div className="flex-1 space-y-9 overflow-y-auto overscroll-contain px-6 py-8 text-base leading-relaxed text-[#ddd8c8]">
              <section>
                <h3 className="font-display text-2xl leading-none font-extrabold text-bone uppercase">
                  Measure a pair you own
                </h3>
                <p className="mt-3">Button up the jeans that fit you best and lay them flat.</p>
                <dl className="mt-4 divide-y divide-rule border-y border-rule">
                  <div className="grid grid-cols-[5rem_1fr] gap-4 py-4">
                    <dt className="font-label font-semibold text-bone">Waist</dt>
                    <dd>Measure straight across the top of the waistband, then double it.</dd>
                  </div>
                  <div className="grid grid-cols-[5rem_1fr] gap-4 py-4">
                    <dt className="font-label font-semibold text-bone">Inseam</dt>
                    <dd>Measure along the inside seam, from the crotch down to the hem.</dd>
                  </div>
                </dl>
                <p className="mt-4">
                  Your measurement can differ from the size on the label, so note down both.
                </p>
              </section>

              {fits.length > 0 && (
                <section>
                  <h3 className="font-display text-2xl leading-none font-extrabold text-bone uppercase">
                    How {name} fits
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {fits.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </section>
              )}

              {sizing?.models && (
                <section>
                  <h3 className="font-display text-2xl leading-none font-extrabold text-bone uppercase">
                    What the models wear
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {sizing.models.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="border-t border-rule pt-8">
                <h3 className="font-display text-2xl leading-none font-extrabold text-bone uppercase">Unsure?</h3>
                <p className="mt-3">Send your measurements and the size on the label before you order.</p>
                <Link
                  href="/contact"
                  className="press mt-5 inline-flex h-[54px] items-center border-[1.5px] border-bone px-7 text-[15px] font-semibold text-bone hover:bg-bone hover:text-night"
                >
                  Message before ordering
                </Link>
              </section>
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
