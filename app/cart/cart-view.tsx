"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Lock, PackageCheck, RotateCcw, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { BundleSummary } from "@/components/cart/bundle-summary";
import { FreeShippingMeter } from "@/components/cart/free-shipping-meter";
import { useCheckout } from "@/components/cart/use-checkout";
import { formatPrice } from "@/lib/format";
import { shippingOptions } from "@/lib/pricing";
import { site } from "@/lib/site";

export function CartView() {
  const { items, subtotal, quote, remove, hydrated } = useCart();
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

  const options = shippingOptions(quote.subtotalCents, quote.maxListCents);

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
                <p className="font-semibold">{formatPrice(item.price)}</p>
              </div>
              <p className="mt-1 text-xs text-ink/50">SKU {item.sku}</p>
              <div className="mt-auto flex items-center gap-4 pt-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-gold-600">One of a kind</span>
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
        <FreeShippingMeter subtotalCents={quote.subtotalCents} maxListCents={quote.maxListCents} />
        <BundleSummary items={items} quote={quote} />
        <dl className="space-y-2 border-t border-ink/10 pt-5 text-sm">
          {quote.savingsCents > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink/60">Cards at list price</dt>
              <dd className="text-ink/50 line-through">{formatPrice(quote.listTotalCents / 100)}</dd>
            </div>
          )}
          {quote.savingsCents > 0 && (
            <div className="flex justify-between text-pine-700">
              <dt>Bundle savings</dt>
              <dd className="font-medium">-{formatPrice(quote.savingsCents / 100)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-bold">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
        </dl>
        <div className="rounded-xl bg-bone p-3 text-xs text-ink/70">
          <p className="font-semibold text-ink">Shipping options at checkout</p>
          <ul className="mt-1 space-y-0.5">
            {options.map((o) => (
              <li key={o.code} className="flex justify-between gap-3">
                <span>{o.displayName.replace(/ \(free\)$/, "")}</span>
                <span className="font-medium">{o.amountCents === 0 ? "Free" : formatPrice(o.amountCents / 100)}</span>
              </li>
            ))}
          </ul>
        </div>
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
            <PackageCheck className="size-4 text-pine-600" /> Local pickup is always free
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
