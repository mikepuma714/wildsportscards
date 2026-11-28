import type { Card } from "./types";

export function cardImage(card: Pick<Card, "slug" | "images">) {
  return card.images[0] ?? `/card-art/${card.slug}`;
}

export function cardImages(card: Pick<Card, "slug" | "images">) {
  return card.images.length ? card.images : [`/card-art/${card.slug}`];
}
