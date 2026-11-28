"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CreditCard, Info, Lock } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

type Line = { slug: string; title: string; price: number; image: string; qty: number };

const input =
  "w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10";

export function DemoCheckoutForm({ lines }: { lines: Line[] }) {
  const router = useRouter();
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const freeShipping = subtotal >= site.shipping.freeThreshold;
  const [method, setMethod] = useState<"standard" | "priority">("standard");
  const [paying, setPaying] = useState(false);
  const shipping = method === "priority" ? site.shipping.priorityRate : freeShipping ? 0 : site.shipping.standardRate;
  const total = subtotal + shipping;

  function pay(e: React.FormEvent) {
    e.preventDefault();
    setPaying(true);
    const ref = `WSC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const items = lines.map((l) => `${l.slug}:${l.qty}`).join(",");
    setTimeout(() => {
      router.push(`/checkout/success?demo=1&ref=${ref}&total=${total.toFixed(2)}&items=${encodeURIComponent(items)}`);
    }, 1200);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-gold-400/50 bg-gold-200/40 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-gold-600" />
        <p>
          <strong>Demo checkout.</strong> No payment is processed. Add a <code>STRIPE_SECRET_KEY</code> and this step
          becomes a real, hosted Stripe Checkout page with Apple Pay, Google Pay, Link, and cards.
        </p>
      </div>

      <div className="grid overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-xl shadow-pine-900/5 lg:grid-cols-2">
        <section className="bg-pine-950 p-8 text-white lg:p-10">
          <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
            <ArrowLeft className="size-4" /> Back to cart
          </Link>
          <div className="mt-8 flex items-center gap-3">
            <Image src="/logo.jpg" alt="" width={40} height={40} className="rounded-full" />
            <span className="font-semibold">{site.name}</span>
          </div>
          <p className="mt-6 text-sm text-white/60">Order total</p>
          <p className="text-4xl font-bold">{formatPrice(total)}</p>

          <ul className="mt-8 space-y-4">
            {lines.map((l) => (
              <li key={l.slug} className="flex gap-4">
                <div className="relative aspect-[5/7] w-12 shrink-0 overflow-hidden rounded-md bg-white/10">
                  <Image src={l.image} alt="" fill sizes="48px" className="object-contain" />
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="line-clamp-2">{l.title}</p>
                  <p className="text-white/50">Qty {l.qty}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(l.price * l.qty)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-8 space-y-2 border-t border-white/10 pt-6 text-sm">
            <div className="flex justify-between">
              <dt className="text-white/60">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/60">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold">
              <dt>Total due</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
        </section>

        <form onSubmit={pay} className="space-y-6 p-8 lg:p-10">
          <button
            type="button"
            onClick={pay}
            className="flex w-full items-center justify-center rounded-lg bg-ink py-3 font-semibold text-white"
          >
            Express checkout · Apple Pay / Google Pay
          </button>
          <div className="flex items-center gap-3 text-xs text-ink/40">
            <span className="h-px flex-1 bg-ink/10" /> Or pay with card <span className="h-px flex-1 bg-ink/10" />
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Contact</legend>
            <input className={input} type="email" defaultValue="collector@example.com" required aria-label="Email" />
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Shipping address</legend>
            <input className={input} defaultValue="Alex Collector" required aria-label="Full name" />
            <input className={input} defaultValue="123 Trailhead Way" required aria-label="Address" />
            <div className="grid grid-cols-3 gap-2">
              <input className={input} defaultValue="Bend" required aria-label="City" />
              <input className={input} defaultValue="OR" required aria-label="State" />
              <input className={input} defaultValue="97701" required aria-label="ZIP" />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Shipping method</legend>
            <div className="space-y-2">
              {(
                [
                  ["standard", freeShipping ? "Free tracked shipping" : "Standard tracked", "3–7 business days", freeShipping ? 0 : site.shipping.standardRate],
                  ["priority", "Priority insured", "2–3 business days", site.shipping.priorityRate],
                ] as const
              ).map(([value, label, eta, price]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition ${
                    method === value ? "border-pine-600 bg-pine-50" : "border-ink/15"
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    checked={method === value}
                    onChange={() => setMethod(value)}
                    className="accent-pine-700"
                  />
                  <span className="flex-1">
                    <span className="block font-medium">{label}</span>
                    <span className="text-ink/50">{eta}</span>
                  </span>
                  <span className="font-semibold">{price === 0 ? "Free" : formatPrice(price)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Payment</legend>
            <div className="relative">
              <input className={`${input} pr-10`} defaultValue="4242 4242 4242 4242" aria-label="Card number" />
              <CreditCard className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input className={input} defaultValue="12 / 30" aria-label="Expiry" />
              <input className={input} defaultValue="123" aria-label="CVC" />
            </div>
          </fieldset>

          <button
            disabled={paying}
            className="shine flex w-full items-center justify-center gap-2 rounded-lg bg-pine-700 py-3.5 font-semibold text-white transition hover:bg-pine-800 disabled:opacity-70"
          >
            <Lock className="size-4" />
            {paying ? "Processing…" : `Pay ${formatPrice(total)}`}
          </button>
          <p className="text-center text-xs text-ink/40">Powered by Stripe · Demo mode</p>
        </form>
      </div>
    </div>
  );
}
