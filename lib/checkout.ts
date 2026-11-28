import { getAllCards } from "./inventory";
import { site } from "./site";
import { getStripe } from "./stripe";
import type { Card } from "./types";

export type CheckoutLine = {
  card: Card;
  qty: number;
  /** Live Stripe price to charge, set by `verifyLiveStock` for Stripe-sourced cards. */
  priceId?: string;
  /** Live unit amount in cents, used for the shipping threshold. */
  unitAmount?: number;
};

export type CheckoutRequestItem = { slug: string; qty: number };

export function parseCheckoutItems(body: unknown): CheckoutRequestItem[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { items?: unknown }).items)) return null;
  const items = (body as { items: unknown[] }).items
    .filter((i): i is CheckoutRequestItem => {
      const item = i as CheckoutRequestItem;
      return typeof item?.slug === "string" && Number.isInteger(item?.qty) && item.qty > 0;
    })
    .slice(0, 50);
  return items.length ? items : null;
}

/** Re-prices the cart from inventory so the client can never set its own prices. */
export async function resolveCheckoutLines(items: CheckoutRequestItem[]) {
  const bySlug = new Map((await getAllCards()).map((c) => [c.slug, c]));
  const lines: CheckoutLine[] = [];
  const problems: string[] = [];

  for (const item of items) {
    const card = bySlug.get(item.slug);
    if (!card) {
      problems.push("A card in your cart is no longer listed.");
    } else if (card.quantity <= 0) {
      problems.push(`${card.title} just sold.`);
    } else {
      lines.push({ card, qty: Math.min(item.qty, card.quantity) });
    }
  }
  return { lines, problems };
}

/**
 * The inventory cache can be a few minutes stale, so right before creating a Checkout Session
 * we ask Stripe whether each card is still for sale and what it currently costs.
 */
export async function verifyLiveStock(lines: CheckoutLine[]) {
  const stripe = getStripe();
  const results = await Promise.all(
    lines.map(async (line): Promise<{ line?: CheckoutLine; problem?: string }> => {
      if (!line.card.stripeProductId) return { line };
      const product = await stripe.products.retrieve(line.card.stripeProductId, { expand: ["default_price"] });
      const price = typeof product.default_price === "object" ? product.default_price : null;
      if (!product.active || !price || price.unit_amount == null) return { problem: `${line.card.title} just sold.` };
      return { line: { ...line, qty: 1, priceId: price.id, unitAmount: price.unit_amount } };
    }),
  );
  return {
    lines: results.flatMap((r) => (r.line ? [r.line] : [])),
    problems: results.flatMap((r) => (r.problem ? [r.problem] : [])),
  };
}

export function shippingFor(subtotal: number) {
  return subtotal >= site.shipping.freeThreshold ? 0 : site.shipping.standardRate;
}

export function encodeItems(items: { slug: string; qty: number }[]) {
  return items.map((i) => `${i.slug}:${i.qty}`).join(",");
}

export function decodeItems(value?: string): CheckoutRequestItem[] {
  if (!value) return [];
  return value
    .split(",")
    .map((pair) => {
      const [slug, qty] = pair.split(":");
      return { slug, qty: Math.max(1, Number(qty) || 1) };
    })
    .filter((i) => i.slug);
}
