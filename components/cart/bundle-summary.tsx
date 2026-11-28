import { formatPrice } from "@/lib/format";
import { BUNDLES, bundleNudges, type PricedItem, type Quote } from "@/lib/pricing";
import type { CartItem } from "./cart-context";

/** Live preview of the automatic bundles. The server recomputes everything at checkout. */
export function BundleSummary({ items, quote }: { items: CartItem[]; quote: Quote }) {
  const titleBySku = new Map(items.map((i) => [i.sku, i.title]));
  const priced: PricedItem[] = items.map((i) => ({ sku: i.sku, unitAmount: Math.round(i.price * 100) }));
  const nudges = bundleNudges(priced);

  if (!quote.bundles.length && !nudges.length) return null;

  return (
    <div className="space-y-2">
      {quote.bundles.map((b) => (
        <div key={b.skus.join("+")} className="rounded-xl bg-pine-50 p-3 text-sm ring-1 ring-pine-200">
          <p className="flex items-center justify-between font-semibold text-pine-900">
            <span>Bundle: {BUNDLES[b.tier].label}</span>
            <span>
              {formatPrice(b.priceCents / 100)}{" "}
              <span className="font-normal text-pine-700">(save {formatPrice((b.listCents - b.priceCents) / 100)})</span>
            </span>
          </p>
          <ul className="mt-1 space-y-0.5 text-xs text-ink/60">
            {b.skus.map((sku) => (
              <li key={sku} className="truncate">
                {titleBySku.get(sku) ?? sku}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {nudges.map((n) => (
        <p key={n.tier} className="rounded-xl bg-bone px-3 py-2 text-xs text-ink/80 ring-1 ring-ink/10">
          Add <strong>{n.need}</strong> more {n.label} card{n.need > 1 ? "s" : ""} to complete a bundle.
        </p>
      ))}
    </div>
  );
}
