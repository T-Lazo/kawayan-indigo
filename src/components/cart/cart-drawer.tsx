"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Cross1Icon, MinusIcon, PlusIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { type CartLine, useCart } from "@/components/cart/cart-context";
import { ParcelPile } from "@/components/cart/parcel-pile";
import { useCheckout } from "@/components/cart/use-checkout";
import { ParcelIcon } from "@/components/icons";
import { formatPrice, photoStyle, products } from "@/lib/products";

/** `checkoutOpen` is off until the shop has somewhere to send orders. */
export function CartDrawer({ checkoutOpen }: { checkoutOpen: boolean }) {
  const { lines, removed, subtotal, open, addedFrom, setOpen, setQuantity, remove, undoRemove } = useCart();
  const { busy, error, checkOut } = useCheckout(checkoutOpen);
  /** The line just put back, so keyboard focus can return to it. */
  const restored = useRef<string | null>(null);

  // The removed line keeps its place in the list until the bag is opened again.
  const rows: (CartLine | null)[] = [...lines];
  if (removed) rows.splice(removed.index, 0, null);

  const undo = () => {
    restored.current = removed?.line.id ?? null;
    undoRemove();
  };

  return (
    <Drawer.Root swipeDirection="right" open={open} onOpenChange={setOpen}>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black opacity-[calc(0.6*(1-var(--drawer-swipe-progress)))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-stretch justify-end">
          <Drawer.Popup className="side-panel flex h-full w-[min(26rem,92vw)] flex-col border-l border-rule bg-night outline-none [transform:translateX(var(--drawer-swipe-movement-x))] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)]">
            <div className="flex h-(--header-h) shrink-0 items-center justify-between border-b border-rule px-6">
              <Drawer.Title className="font-display text-3xl font-extrabold uppercase">Your bag</Drawer.Title>
              <Drawer.Close
                aria-label="Close bag"
                className="press -mr-2 inline-flex size-11 [--press:0.88] items-center justify-center"
              >
                <Cross1Icon width={20} height={20} />
              </Drawer.Close>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-start gap-6 px-6 pb-10">
                {removed ? <UndoRow name={removed.line.name} onUndo={undo} /> : <div className="pt-4" />}
                <Drawer.Description className="text-muted">Your bag is empty.</Drawer.Description>
                <Link
                  href="/shop"
                  onClick={() => setOpen(false)}
                  className="press inline-flex h-[54px] items-center border-[1.5px] border-bone px-7 text-[15px] font-semibold"
                >
                  Shop the jeans
                </Link>
              </div>
            ) : (
              <>
                <Drawer.Description className="sr-only">
                  {lines.length} {lines.length === 1 ? "item" : "items"} in your bag
                </Drawer.Description>
                <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain px-6">
                  <ul className="divide-y divide-rule">
                    {rows.map((line) =>
                      line === null ? (
                        <li key="removed">
                          <UndoRow name={removed!.line.name} onUndo={undo} />
                        </li>
                      ) : (
                        <li key={line.id} className="flex gap-4 py-6 max-[359px]:gap-3">
                          <LinePhoto line={line} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-4">
                              <p className="min-w-0 font-display text-2xl leading-none font-extrabold uppercase">{line.name}</p>
                              <p className="font-display text-2xl leading-none font-extrabold">
                                {formatPrice(line.price * line.quantity)}
                              </p>
                            </div>
                            <p className="mt-2 font-label text-[15px] text-muted">
                              Waist {line.waist} · Inseam {line.inseam}
                              {line.fit && ` · ${line.fit}`}
                            </p>
                            {line.tag && (
                              <p className="font-label text-[15px] text-muted">
                                Leather tag: <span className="text-bone">{line.tag}</span>
                              </p>
                            )}
                            <div className="mt-4 flex items-center justify-between">
                              <div className="flex items-center border border-rule">
                                <button
                                  type="button"
                                  aria-label={`One fewer ${line.name}`}
                                  onClick={() => setQuantity(line.id, line.quantity - 1)}
                                  className="press inline-flex size-10 [--press:0.86] items-center justify-center"
                                >
                                  <MinusIcon />
                                </button>
                                <span aria-live="polite" className="w-8 text-center font-label">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`One more ${line.name}`}
                                  onClick={() => setQuantity(line.id, line.quantity + 1)}
                                  className="press inline-flex size-10 [--press:0.86] items-center justify-center"
                                >
                                  <PlusIcon />
                                </button>
                              </div>
                              <button
                                type="button"
                                ref={(el) => {
                                  if (!el || restored.current !== line.id) return;
                                  restored.current = null;
                                  el.focus();
                                }}
                                onClick={() => remove(line.id)}
                                className="font-label text-[15px] text-muted underline underline-offset-4 hover:text-bone"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ),
                    )}
                  </ul>
                  {/* The logo's carabao with the order. It only shows when the list leaves it room, and walks while checkout opens. */}
                  <div className="flex flex-1 flex-col items-center justify-end [container-type:size]">
                    <div
                      aria-hidden
                      data-busy={busy || undefined}
                      className="parcel-run hidden items-end [@container(min-height:130px)]:flex"
                    >
                      <ParcelPile from={addedFrom} />
                      <div className="carabao" />
                    </div>
                  </div>
                </div>
                <div className="border-t border-rule px-6 pt-5 pb-[18px]">
                  <div className="flex items-baseline justify-between">
                    <span className="font-label text-[15px] text-muted">Subtotal</span>
                    <span className="font-display text-3xl font-extrabold">{formatPrice(subtotal)}</span>
                  </div>
                  <p role="alert" className="font-label text-[15px] font-semibold text-[#e8b4a0] not-empty:mt-4">
                    {error}
                  </p>
                  <button
                    type="button"
                    disabled={!checkoutOpen || busy}
                    onClick={() => {
                      navigator.vibrate?.(12);
                      checkOut();
                    }}
                    data-busy={busy || undefined}
                    className="patch-button mt-5 h-[54px] w-full text-[15px] font-semibold text-night"
                  >
                    {checkoutOpen && <Seam />}
                    {busy ? "Opening checkout…" : "Checkout"}
                  </button>
                  {!checkoutOpen && (
                    <p className="mt-2 text-center font-label text-sm text-muted">Checkout isn&apos;t connected yet.</p>
                  )}
                  {/* Two short lines, so the badge Netlify puts in the corner of the screen fits beside them. */}
                  <div className="mt-5 flex h-[38px] items-center gap-2.5">
                    <ParcelIcon width={38} height={34} className="hidden shrink-0 text-thread min-[385px]:block" />
                    <p className="font-label text-sm leading-tight text-muted max-[340px]:text-xs">
                      Shipping added
                      <br />
                      at checkout.
                    </p>
                  </div>
                </div>
              </>
            )}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** The shop photo of the jeans. The name beside it already says which pair it is, so it has no alt text. */
function LinePhoto({ line }: { line: CartLine }) {
  const card = line.photo ?? products.find((p) => p.handle === line.handle)?.card;
  if (!card) return null;
  return (
    <div className="relative h-[110px] w-[88px] shrink-0 overflow-hidden bg-night-2 max-[359px]:h-20 max-[359px]:w-16">
      <Image src={card.src} alt="" fill sizes="88px" style={photoStyle(card)} className="object-cover" />
    </div>
  );
}

/** Gold thread sewn around the button when the bag opens. It keeps moving while checkout is on its way. */
function Seam() {
  return (
    <svg aria-hidden className="seam-line">
      <mask id="checkout-seam">
        <rect pathLength={1} />
      </mask>
      <rect mask="url(#checkout-seam)" />
    </svg>
  );
}

/** Stands in for a line that was just removed. It takes focus, because the button pressed is gone. */
function UndoRow({ name, onUndo }: { name: string; onUndo: () => void }) {
  return (
    <p className="flex w-full items-center justify-between py-6 font-label text-[15px] text-muted">
      {name} removed
      <button
        type="button"
        autoFocus
        aria-label={`Undo, put ${name} back`}
        onClick={onUndo}
        className="press -my-2 py-2 font-semibold text-bone underline underline-offset-4"
      >
        Undo
      </button>
    </p>
  );
}
