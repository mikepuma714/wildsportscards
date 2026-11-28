"use client";

import { Check, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import type { CartItem } from "@/components/cart/cart-context";

type Props = {
  item: Omit<CartItem, "qty">;
  variant?: "primary" | "compact";
};

export function AddToCartButton({ item, variant = "primary" }: Props) {
  const { add, has, items, open } = useCart();
  const inCart = has(item.slug);
  const cartQty = items.find((i) => i.slug === item.slug)?.qty ?? 0;
  const soldOut = item.maxQty <= 0;
  const maxed = inCart && cartQty >= item.maxQty;

  if (variant === "compact") {
    return (
      <button
        type="button"
        disabled={soldOut}
        onClick={(e) => {
          e.preventDefault();
          if (maxed) open();
          else add(item);
        }}
        aria-label={soldOut ? "Sold out" : maxed ? "In cart, view cart" : `Add ${item.title} to cart`}
        className={`grid size-10 place-items-center rounded-full shadow-lg transition ${
          maxed ? "bg-pine-700 text-white" : "bg-white text-ink hover:bg-ink hover:text-white"
        } disabled:hidden`}
      >
        {maxed ? <Check className="size-4" /> : <Plus className="size-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => (maxed ? open() : add(item))}
      className="shine flex w-full items-center justify-center gap-2 rounded-full bg-pine-700 px-8 py-4 text-base font-semibold text-white transition hover:bg-pine-800 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/50"
    >
      {soldOut ? (
        "Sold out"
      ) : maxed ? (
        <>
          <Check className="size-5" /> In your cart · View cart
        </>
      ) : (
        <>
          <ShoppingBag className="size-5" /> Add to cart
        </>
      )}
    </button>
  );
}
