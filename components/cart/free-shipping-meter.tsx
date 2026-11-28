import { formatPrice } from "@/lib/format";
import { nextFreeShipping } from "@/lib/pricing";

/** Progress toward the next free-shipping milestone, based on the post-bundle subtotal. */
export function FreeShippingMeter({ subtotalCents, maxListCents }: { subtotalCents: number; maxListCents: number }) {
  const next = nextFreeShipping(subtotalCents, maxListCents);

  if (!next) {
    return <p className="text-sm font-semibold text-pine-700">You&apos;ve unlocked free shipping on every option.</p>;
  }

  const remaining = next.thresholdCents - subtotalCents;
  const pct = Math.min(100, (subtotalCents / next.thresholdCents) * 100);
  const what = next.kind === "envelope" ? "a free envelope" : "a free tracked premium mailer";

  return (
    <div>
      <p className="text-sm text-ink/80">
        Spend <strong className="text-ink">{formatPrice(remaining / 100 + 0.01)}</strong> more for {what}.
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-pine-500 to-gold-500 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
