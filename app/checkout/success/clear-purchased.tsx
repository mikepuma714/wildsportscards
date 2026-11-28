"use client";

import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-context";

export function ClearPurchased({ skus }: { skus: string[] }) {
  const { hydrated, removeSkus, clear } = useCart();
  const key = skus.join(",");

  useEffect(() => {
    if (!hydrated) return;
    if (key) removeSkus(key.split(","));
    else clear();
  }, [hydrated, key, removeSkus, clear]);

  return null;
}
