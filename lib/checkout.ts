import "server-only";
import { getAllCards } from "./inventory";
import { priceCart, shippingOptions, type Quote, type ShippingOption } from "./pricing";
import { getStripe, isStripeConfigured } from "./stripe";

const MAX_CART_SKUS = 50;

/** A card as it exists right now (live Stripe data in production, inventory in demo mode). */
export type LiveCard = {
  sku: string;
  name: string;
  unitAmount: number;
  /** Stripe price id; absent only in demo mode. */
  priceId?: string;
  image?: string;
  slug?: string;
};

export type CheckoutQuote = {
  cards: LiveCard[];
  quote: Quote;
  shipping: ShippingOption[];
};

export type CheckoutResult = ({ ok: true } & CheckoutQuote) | { ok: false; status: number; error: string };

/** The browser sends only SKUs. Returns null for anything malformed or empty. */
export function parseSkus(body: unknown): string[] | null {
  const skus = (body as { skus?: unknown } | null)?.skus;
  if (!Array.isArray(skus) || !skus.length || skus.length > MAX_CART_SKUS) return null;
  if (!skus.every((s) => typeof s === "string" && s.trim().length > 0 && s.length <= 100)) return null;
  return (skus as string[]).map((s) => s.trim());
}

const fail = (status: number, error: string): CheckoutResult => ({ ok: false, status, error });

/**
 * Re-reads every SKU live, then re-runs the bundle and shipping rules from the live prices.
 * Nothing the browser says about prices, tiers or fees is ever used.
 */
export async function quoteSkus(skus: string[]): Promise<CheckoutResult> {
  if (new Set(skus).size !== skus.length) return fail(400, "Each card can only be in your cart once.");

  const found = isStripeConfigured() ? await loadFromStripe(skus) : await loadFromInventory(skus);
  if (!found.ok) return found;

  const quote = priceCart(found.cards.map((c) => ({ sku: c.sku, unitAmount: c.unitAmount })));
  return { ok: true, cards: found.cards, quote, shipping: shippingOptions(quote.subtotalCents, quote.maxListCents) };
}

type Loaded = { ok: true; cards: LiveCard[] } | { ok: false; status: number; error: string };

async function loadFromStripe(skus: string[]): Promise<Loaded> {
  const stripe = getStripe();
  const results = await Promise.all(
    skus.map(async (sku): Promise<{ card?: LiveCard; status?: number; error?: string }> => {
      let product;
      try {
        product = await stripe.products.retrieve(sku, { expand: ["default_price"] });
      } catch (err) {
        if ((err as { code?: string }).code === "resource_missing") {
          return { status: 400, error: `${sku} is not a card we sell.` };
        }
        throw err;
      }
      const price = typeof product.default_price === "object" ? product.default_price : null;
      if (!product.active) return { status: 409, error: `${product.name} has already sold.` };
      if (!price || price.unit_amount == null || price.currency !== "usd" || price.type !== "one_time") {
        return { status: 409, error: `${product.name} is not available right now.` };
      }
      return {
        card: { sku: product.id, name: product.name, unitAmount: price.unit_amount, priceId: price.id, image: product.images[0] },
      };
    }),
  );

  const failed = results.filter((r) => r.error);
  if (failed.length) {
    return { ok: false, status: Math.max(...failed.map((f) => f.status ?? 409)), error: failed.map((f) => f.error).join(" ") };
  }
  return { ok: true, cards: results.map((r) => r.card!) };
}

async function loadFromInventory(skus: string[]): Promise<Loaded> {
  const bySku = new Map((await getAllCards()).map((c) => [c.sku, c]));
  const cards: LiveCard[] = [];
  const problems: string[] = [];
  let status = 409;

  for (const sku of skus) {
    const card = bySku.get(sku);
    if (!card) {
      problems.push(`${sku} is not a card we sell.`);
      status = 400;
    } else if (card.quantity <= 0) {
      problems.push(`${card.title} has already sold.`);
    } else {
      cards.push({ sku, name: card.title, unitAmount: Math.round(card.price * 100), slug: card.slug });
    }
  }
  return problems.length ? { ok: false, status, error: problems.join(" ") } : { ok: true, cards };
}

export function encodeSkus(skus: string[]) {
  return skus.join(",");
}

export function decodeSkus(value?: string): string[] {
  return value ? value.split(",").map((s) => s.trim()).filter(Boolean) : [];
}
