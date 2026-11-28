"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { priceCart, type Quote } from "@/lib/pricing";

/** Every card is one-of-one, so a cart line is just the card: there is no quantity. */
export type CartItem = {
  slug: string;
  sku: string;
  title: string;
  /** List price in dollars. */
  price: number;
  image: string;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  /** Post-bundle subtotal in dollars (same algorithm the server uses at checkout). */
  subtotal: number;
  quote: Quote;
  isOpen: boolean;
  hydrated: boolean;
  open: () => void;
  close: () => void;
  add: (item: CartItem) => void;
  remove: (slug: string) => void;
  removeSkus: (skus: string[]) => void;
  clear: () => void;
  has: (slug: string) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "wsc-cart-v2";

export const cents = (dollars: number) => Math.round(dollars * 100);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      // The old v1 cart carried quantities; it is simply dropped.
      localStorage.removeItem("wsc-cart-v1");
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: CartItem[] = JSON.parse(saved);
        const seen = new Set<string>();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount
        setItems(parsed.filter((i) => i?.slug && i.sku && !seen.has(i.sku) && seen.add(i.sku)));
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const add = useCallback((item: CartItem) => {
    setItems((prev) => (prev.some((i) => i.sku === item.sku) ? prev : [...prev, item]));
    setIsOpen(true);
  }, []);

  const remove = useCallback((slug: string) => setItems((prev) => prev.filter((i) => i.slug !== slug)), []);
  const removeSkus = useCallback(
    (skus: string[]) => setItems((prev) => prev.filter((i) => !skus.includes(i.sku))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const quote = priceCart(items.map((i) => ({ sku: i.sku, unitAmount: cents(i.price) })));
    return {
      items,
      count: items.length,
      subtotal: quote.subtotalCents / 100,
      quote,
      isOpen,
      hydrated,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      remove,
      removeSkus,
      clear,
      has: (slug) => items.some((i) => i.slug === slug),
    };
  }, [items, isOpen, hydrated, add, remove, removeSkus, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
