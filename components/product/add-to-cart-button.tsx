"use client";

import { Check, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import type { CartItem } from "@/components/cart/cart-context";

type Props = {
  item: CartItem;
  soldOut?: boolean;
  variant?: "primary" | "compact";
};

/** Every card is one-of-one, so adding is idempotent: a card already in the cart just opens the cart. */
export function AddToCartButton({ item, soldOut = false, variant = "primary" }: Props) {
  const { add, has, open } = useCart();
  const inCart = has(item.slug);

  if (variant === "compact") {
    return (
      <button
        type="button"
        disabled={soldOut}
        onClick={(e) => {
          e.preventDefault();
          if (inCart) open();
          else add(item);
        }}
        aria-label={soldOut ? "Sold out" : inCart ? "In cart, view cart" : `Add ${item.title} to cart`}
        className={`grid size-10 place-items-center rounded-full shadow-lg transition ${
          inCart ? "bg-pine-700 text-white" : "bg-white text-ink hover:bg-ink hover:text-white"
        } disabled:hidden`}
      >
        {inCart ? <Check className="size-4" /> : <Plus className="size-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => (inCart ? open() : add(item))}
      className="shine flex w-full items-center justify-center gap-2 rounded-full bg-pine-700 px-8 py-4 text-base font-semibold text-white transition hover:bg-pine-800 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/50"
    >
      {soldOut ? (
        "Sold out"
      ) : inCart ? (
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
