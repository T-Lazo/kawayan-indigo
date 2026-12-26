import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import type { Checkout, Problem } from "@/lib/checkout/order";

const PENDING_KEY = "ki-checkout";
/** Shopify also deletes carts nobody came back to, so an old one no longer proves a payment. */
const PENDING_DAYS = 7;

type Pending = { id: string; lines: string[]; at: number };

const post = (path: string, body: unknown) =>
  fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/** Takes the bag to the payment page, and empties it once that payment has gone through. */
export function useCheckout(open: boolean) {
  const { lines, setPrices, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState({ message: "", contents: "" });
  const contents = lines.map((l) => `${l.id}×${l.quantity}`).join();

  useEffect(() => {
    if (!open) return;
    const clearIfPaid = async () => {
      try {
        const saved = window.localStorage.getItem(PENDING_KEY);
        if (!saved) return;
        const pending: Pending = JSON.parse(saved);
        const fresh = Date.now() - pending.at < PENDING_DAYS * 86_400_000;
        const paid = fresh && (await post("/api/checkout/status", { id: pending.id }).then((r) => r.json())).paid;
        if (paid) clear(pending.lines);
        if (paid || !fresh) window.localStorage.removeItem(PENDING_KEY);
      } catch {
        // Not knowing leaves the bag as it is.
      }
    };
    // Going back from the payment page can show this page exactly as it was left.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      setBusy(false);
      clearIfPaid();
    };
    clearIfPaid();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [open, clear]);

  async function checkOut() {
    setBusy(true);
    setError({ message: "", contents });
    try {
      const response = await post("/api/checkout", { lines });
      const answer: Checkout | Problem = await response.json();
      if ("url" in answer) {
        const pending: Pending = { id: answer.id, lines: lines.map((l) => l.id), at: Date.now() };
        try {
          window.localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
        } catch {
          // Without storage the bag just isn't emptied afterwards.
        }
        window.location.assign(answer.url);
        return;
      }
      if (answer.prices) setPrices(answer.prices);
      setError({ message: answer.message, contents });
    } catch {
      setError({ message: "Checkout couldn't be reached. Check your connection and try again.", contents });
    }
    setBusy(false);
  }

  // The message goes away once the bag has changed.
  return { busy, error: error.contents === contents ? error.message : "", checkOut };
}
