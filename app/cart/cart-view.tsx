"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Lock, Minus, Plus, RotateCcw, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { FreeShippingMeter } from "@/components/cart/free-shipping-meter";
import { useCheckout } from "@/components/cart/use-checkout";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

export function CartView() {
  const { items, subtotal, setQty, remove, hydrated } = useCart();
  const { checkout, loading, error } = useCheckout();

  if (!hydrated) return <div className="mt-8 h-64 animate-pulse rounded-3xl bg-ink/5" />;

  if (!items.length) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed border-ink/20 bg-white p-16 text-center">
        <p className="font-display text-3xl font-extrabold uppercase italic">Nothing here yet</p>
        <p className="mt-2 text-ink/60">Your next grail is waiting.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-pine-700 px-6 py-3 font-semibold text-white">
          Shop all cards
        </Link>
      </div>
    );
  }

  const shipping = subtotal >= site.shipping.freeThreshold ? 0 : site.shipping.standardRate;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white px-6">
        {items.map((item) => (
          <li key={item.slug} className="flex gap-5 py-6">
            <Link
              href={`/cards/${item.slug}`}
              className="relative aspect-[5/7] w-24 shrink-0 overflow-hidden rounded-xl bg-bone sm:w-28"
            >
              <Image src={item.image} alt={item.title} fill sizes="112px" className="object-contain p-1" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <Link href={`/cards/${item.slug}`} className="font-medium leading-snug hover:text-pine-700">
                  {item.title}
                </Link>
                <p className="font-semibold">{formatPrice(item.price * item.qty)}</p>
              </div>
              <p className="mt-1 text-xs text-ink/50">SKU {item.sku}</p>
              <div className="mt-auto flex items-center gap-4 pt-3">
                {item.maxQty > 1 ? (
                  <div className="flex items-center rounded-full border border-ink/15">
                    <button aria-label="Decrease quantity" className="p-2" onClick={() => setQty(item.slug, item.qty - 1)}>
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm tabular-nums">{item.qty}</span>
                    <button
                      aria-label="Increase quantity"
                      className="p-2 disabled:opacity-30"
                      disabled={item.qty >= item.maxQty}
                      onClick={() => setQty(item.slug, item.qty + 1)}
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-semibold uppercase tracking-wide text-gold-600">One of a kind</span>
                )}
                <button
                  onClick={() => remove(item.slug)}
                  className="flex items-center gap-1 text-sm text-ink/50 hover:text-red-600"
                >
                  <Trash2 className="size-4" /> Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit space-y-5 rounded-3xl border border-ink/10 bg-white p-6 lg:sticky lg:top-28">
        <FreeShippingMeter subtotal={subtotal} />
        <dl className="space-y-2 border-t border-ink/10 pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">Subtotal</dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/60">Shipping</dt>
            <dd className="font-medium">{shipping === 0 ? "Free" : `From ${formatPrice(shipping)}`}</dd>
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-bold">
            <dt>Estimated total</dt>
            <dd>{formatPrice(subtotal + shipping)}</dd>
          </div>
        </dl>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button
          onClick={checkout}
          disabled={loading}
          className="shine flex w-full items-center justify-center gap-2 rounded-full bg-pine-700 py-4 font-semibold text-white transition hover:bg-pine-800 disabled:opacity-60"
        >
          <Lock className="size-4" />
          {loading ? "Redirecting…" : "Secure checkout"}
        </button>
        <ul className="space-y-2 text-xs text-ink/60">
          <li className="flex items-center gap-2">
            <Truck className="size-4 text-pine-600" /> Ships in {site.shipping.handlingDays}
          </li>
          <li className="flex items-center gap-2">
            <RotateCcw className="size-4 text-pine-600" /> {site.returns.days}-day returns
          </li>
          <li className="flex items-center gap-2">
            <BadgeCheck className="size-4 text-pine-600" /> Apple Pay, Google Pay, Link & all major cards
          </li>
        </ul>
      </aside>
    </div>
  );
}
