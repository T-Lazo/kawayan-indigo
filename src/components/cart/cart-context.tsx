"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  id: string;
  handle: string;
  name: string;
  price: number;
  waist: number;
  inseam: number;
  fit: string;
  tag?: string;
  quantity: number;
};

type NewLine = Omit<CartLine, "id" | "quantity">;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: NewLine) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
};

const STORAGE_KEY = "ki-cart";
const CartContext = createContext<CartContextValue | null>(null);

/** Identical configurations share one line, so adding the same pair twice bumps its quantity. */
const lineId = (l: NewLine) => [l.handle, l.waist, l.inseam, l.fit, l.tag].join("|");

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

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

  const add = useCallback((line: NewLine) => {
    const id = lineId(line);
    setLines((prev) => {
      const existing = prev.find((l) => l.id === id);
      if (existing) return prev.map((l) => (l.id === id ? { ...l, quantity: l.quantity + 1 } : l));
      return [...prev, { ...line, id, quantity: 1 }];
    });
    setOpen(true);
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setLines((prev) =>
      quantity < 1 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, quantity } : l)),
    );
  }, []);

  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.id !== id)), []);

  const value = useMemo(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.price * l.quantity, 0),
      open,
      setOpen,
      add,
      setQuantity,
      remove,
    }),
    [lines, open, add, setQuantity, remove],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
