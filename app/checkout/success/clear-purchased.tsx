"use client";

import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-context";

export function ClearPurchased({ slugs }: { slugs: string[] }) {
  const { hydrated, remove, clear } = useCart();
  const key = slugs.join(",");

  useEffect(() => {
    if (!hydrated) return;
    if (key) key.split(",").forEach(remove);
    else clear();
  }, [hydrated, key, remove, clear]);

  return null;
}
