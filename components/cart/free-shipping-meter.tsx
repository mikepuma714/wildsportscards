import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

export function FreeShippingMeter({ subtotal }: { subtotal: number }) {
  const threshold = site.shipping.freeThreshold;
  const pct = Math.min(100, (subtotal / threshold) * 100);
  const remaining = threshold - subtotal;

  return (
    <div>
      <p className="text-sm text-ink/80">
        {remaining > 0 ? (
          <>
            You&apos;re <strong className="text-ink">{formatPrice(remaining)}</strong> away from free shipping.
          </>
        ) : (
          <strong className="text-pine-700">You&apos;ve unlocked free tracked shipping.</strong>
        )}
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
