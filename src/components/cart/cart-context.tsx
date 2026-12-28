"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Photo } from "@/lib/products";

export type CartLine = {
  id: string;
  handle: string;
  name: string;
  price: number;
  waist: number;
  inseam: number;
  fit: string;
  tag?: string;
  /** Missing in bags saved before lines had one. */
  photo?: Photo;
  quantity: number;
};

/** The line taken out last, and where it sat, so it can be put back. */
type Removed = { line: CartLine; index: number };

type NewLine = Omit<CartLine, "id" | "quantity">;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  removed: Removed | null;
  open: boolean;
  /** Where the button was that just added something, while the bag it opened is up. */
  addedFrom: DOMRect | null;
  setOpen: (open: boolean) => void;
  add: (line: NewLine, from: DOMRect) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  undoRemove: () => void;
  /** New prices by line id, when the shop's have changed. */
  setPrices: (prices: Record<string, number>) => void;
  /** Takes out lines that have been paid for. */
  clear: (ids: string[]) => void;
};

const STORAGE_KEY = "ki-cart";
const CartContext = createContext<CartContextValue | null>(null);

/** Identical configurations share one line, so adding the same pair twice bumps its quantity. */
const lineId = (l: NewLine) => [l.handle, l.waist, l.inseam, l.fit, l.tag].join("|");

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [removed, setRemoved] = useState<Removed | null>(null);
  const [open, setOpenState] = useState(false);
  const [addedFrom, setAddedFrom] = useState<DOMRect | null>(null);

  // Read after mount so the server and first client render agree.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setLines(JSON.parse(saved));
    } catch {
      // A corrupt or blocked store just means an empty bag.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage can be full or disabled; the bag still works for this visit.
    }
  }, [lines, loaded]);

  // Undo lasts until the bag is opened again, so it stays put while the bag slides shut.
  const setOpen = useCallback((next: boolean) => {
    if (next) {
      setRemoved(null);
      setAddedFrom(null);
    }
    setOpenState(next);
  }, []);

  const add = useCallback(
    (line: NewLine, from: DOMRect) => {
      const id = lineId(line);
      setLines((prev) => {
        const existing = prev.find((l) => l.id === id);
        if (existing) return prev.map((l) => (l.id === id ? { ...l, quantity: l.quantity + 1 } : l));
        return [...prev, { ...line, id, quantity: 1 }];
      });
      setOpen(true);
      setAddedFrom(from);
    },
    [setOpen],
  );

  const remove = useCallback(
    (id: string) => {
      const index = lines.findIndex((l) => l.id === id);
      if (index < 0) return;
      setRemoved({ line: lines[index], index });
      setAddedFrom(null);
      setLines(lines.filter((l) => l.id !== id));
    },
    [lines],
  );

  const undoRemove = useCallback(() => {
    if (!removed) return;
    setLines((prev) => prev.toSpliced(removed.index, 0, removed.line));
    setRemoved(null);
  }, [removed]);

  const setQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity < 1) remove(id);
      else setLines((prev) => prev.map((l) => (l.id === id ? { ...l, quantity } : l)));
    },
    [remove],
  );

  const setPrices = useCallback((prices: Record<string, number>) => {
    setLines((prev) => prev.map((l) => ({ ...l, price: prices[l.id] ?? l.price })));
  }, []);

  const clear = useCallback((ids: string[]) => {
    setLines((prev) => prev.filter((l) => !ids.includes(l.id)));
  }, []);

  const value = useMemo(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.price * l.quantity, 0),
      removed,
      open,
      addedFrom,
      setOpen,
      add,
      setQuantity,
      remove,
      undoRemove,
      setPrices,
      clear,
    }),
    [lines, removed, open, addedFrom, setOpen, add, setQuantity, remove, undoRemove, setPrices, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
