import { BUNDLES, tierFor } from "@/lib/pricing";
import type { Card } from "@/lib/types";

const base = "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider";

/** Bundle eligibility follows the live list price, so the badge never disagrees with checkout. */
export function bundleLabelFor(card: Pick<Card, "price" | "quantity">) {
  if (card.quantity <= 0) return undefined;
  const tier = tierFor(Math.round(card.price * 100));
  return tier === "none" ? undefined : BUNDLES[tier].label;
}

export function CardBadges({ card, size = "sm" }: { card: Card; size?: "sm" | "md" }) {
  const cls = size === "md" ? "!text-xs !px-2 !py-1" : "";
  const bundle = bundleLabelFor(card);
  return (
    <div className="flex flex-wrap gap-1">
      {bundle && <span className={`${base} ${cls} bg-pine-50 text-pine-800 ring-1 ring-pine-200`}>{bundle}</span>}
      {card.grader && (
        <span className={`${base} ${cls} bg-ink text-white`}>
          {card.grader} {card.grade}
        </span>
      )}
      {card.rookie && <span className={`${base} ${cls} bg-gold-400 text-ink`}>RC</span>}
      {card.autograph && <span className={`${base} ${cls} bg-pine-700 text-white`}>Auto</span>}
      {card.memorabilia && <span className={`${base} ${cls} bg-cougar text-ink`}>Patch</span>}
      {card.printRun && (
        <span className={`${base} ${cls} border border-ink/20 bg-white text-ink`}>
          {card.serialNumber ? `${card.serialNumber}/${card.printRun}` : `/${card.printRun}`}
        </span>
      )}
    </div>
  );
}
