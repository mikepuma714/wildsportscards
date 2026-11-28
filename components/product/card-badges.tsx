import type { Card } from "@/lib/types";

const base = "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider";

export function CardBadges({ card, size = "sm" }: { card: Card; size?: "sm" | "md" }) {
  const cls = size === "md" ? "!text-xs !px-2 !py-1" : "";
  return (
    <div className="flex flex-wrap gap-1">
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
