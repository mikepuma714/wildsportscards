import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { cardImage } from "@/lib/images";
import type { Card } from "@/lib/types";
import { AddToCartButton } from "./add-to-cart-button";
import { CardBadges } from "./card-badges";

export function ProductCard({ card, priority = false }: { card: Card; priority?: boolean }) {
  const image = cardImage(card);
  const soldOut = card.quantity <= 0;

  return (
    <article className="group relative flex flex-col">
      <Link
        href={`/cards/${card.slug}`}
        className="shine relative block aspect-[5/7] overflow-hidden rounded-2xl bg-gradient-to-b from-white to-ink/[0.04] ring-1 ring-ink/5 transition group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-pine-900/10"
      >
        <Image
          src={image}
          alt={card.title}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
          className="object-contain p-3 transition duration-500 group-hover:scale-[1.03]"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase text-white">
            Sold
          </span>
        )}
        {!soldOut && card.compareAtPrice && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold uppercase text-white">
            Sale
          </span>
        )}
      </Link>
      <div className="absolute right-3 top-3 opacity-100 transition md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
        <AddToCartButton
          variant="compact"
          item={{
            slug: card.slug,
            sku: card.sku,
            title: card.title,
            price: card.price,
            image,
            maxQty: card.quantity,
          }}
        />
      </div>
      <div className="mt-3 flex flex-1 flex-col gap-1.5 px-1">
        <CardBadges card={card} />
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-ink/90">
          <Link href={`/cards/${card.slug}`} className="hover:text-pine-700">
            {card.title}
          </Link>
        </h3>
        <p className="mt-auto flex items-baseline gap-2">
          <span className="text-base font-bold">{formatPrice(card.price)}</span>
          {card.compareAtPrice && (
            <span className="text-sm text-ink/40 line-through">{formatPrice(card.compareAtPrice)}</span>
          )}
        </p>
      </div>
    </article>
  );
}

export function ProductGrid({ cards, priorityCount = 0 }: { cards: Card[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
      {cards.map((card, i) => (
        <ProductCard key={card.slug} card={card} priority={i < priorityCount} />
      ))}
    </div>
  );
}
