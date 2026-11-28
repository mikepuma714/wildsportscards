"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Lock, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { useCart } from "./cart-context";
import { FreeShippingMeter } from "./free-shipping-meter";
import { useCheckout } from "./use-checkout";

export function CartDrawer() {
  const { items, isOpen, close, subtotal, setQty, remove, count } = useCart();
  const { checkout, loading, error } = useCheckout();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button aria-label="Close cart" className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={close} />
      <aside className="animate-slide-in absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-2xl font-bold uppercase italic">
            Your Cart <span className="text-ink/40">({count})</span>
          </h2>
          <button onClick={close} className="rounded-full p-2 hover:bg-ink/5" aria-label="Close cart">
            <X className="size-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-pine-50 text-pine-700">
              <ShoppingBag className="size-7" />
            </div>
            <p className="font-display text-2xl font-bold uppercase italic">Your cart is empty</p>
            <p className="text-sm text-ink/60">The hunt starts here. New cards drop every week.</p>
            <Link
              href="/shop"
              onClick={close}
              className="rounded-full bg-pine-700 px-6 py-3 text-sm font-semibold text-white hover:bg-pine-800"
            >
              Shop all cards
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink/10 px-5 py-4">
              <FreeShippingMeter subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.slug} className="flex gap-4 py-4">
                  <Link
                    href={`/cards/${item.slug}`}
                    onClick={close}
                    className="relative aspect-[5/7] w-20 shrink-0 overflow-hidden rounded-lg bg-bone"
                  >
                    <Image src={item.image} alt={item.title} fill sizes="80px" className="object-contain" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      href={`/cards/${item.slug}`}
                      onClick={close}
                      className="line-clamp-2 text-sm font-medium leading-snug hover:text-pine-700"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-sm font-semibold">{formatPrice(item.price)}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      {item.maxQty > 1 ? (
                        <div className="flex items-center rounded-full border border-ink/15">
                          <button
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:text-pine-700"
                            onClick={() => setQty(item.slug, item.qty - 1)}
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">{item.qty}</span>
                          <button
                            aria-label="Increase quantity"
                            className="p-1.5 hover:text-pine-700 disabled:opacity-30"
                            disabled={item.qty >= item.maxQty}
                            onClick={() => setQty(item.slug, item.qty + 1)}
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium uppercase tracking-wide text-gold-600">1 of 1 in stock</span>
                      )}
                      <button
                        onClick={() => remove(item.slug)}
                        className="p-1.5 text-ink/40 hover:text-red-600"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-ink/10 bg-bone/60 px-5 py-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink/70">Subtotal</span>
                <span className="text-lg font-bold">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-ink/50">Shipping and taxes calculated at checkout.</p>
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button
                onClick={checkout}
                disabled={loading}
                className="shine flex w-full items-center justify-center gap-2 rounded-full bg-pine-700 py-3.5 font-semibold text-white transition hover:bg-pine-800 disabled:opacity-60"
              >
                <Lock className="size-4" />
                {loading ? "Redirecting to secure checkout…" : "Secure checkout"}
              </button>
              <Link
                href="/cart"
                onClick={close}
                className="block text-center text-sm font-medium text-ink/70 underline-offset-4 hover:underline"
              >
                View full cart
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
