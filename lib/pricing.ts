/**
 * Bundle pricing and shipping rules (see CHECKOUT_SPEC.md).
 *
 * Pure functions with no server-only imports: the checkout route and the cart preview both use
 * them so the number a shopper sees is the number Stripe charges. All amounts are integer cents.
 */

export type Tier = "A" | "B";
export type TierOrNone = Tier | "none";

export const BUNDLE_SIZE = 3;

export const BUNDLES: Record<Tier, { priceCents: number; label: string }> = {
  A: { priceCents: 500, label: "3 for $5" },
  B: { priceCents: 1000, label: "3 for $10" },
};

export const SHIPPING = {
  envelope: { feeCents: 250, freeAboveCents: 1500, hiddenAboveListCents: 2000 },
  premium: { feeCents: 500, freeAboveCents: 2500 },
} as const;

/** Tier comes from the live price, never from a metadata tag that could be stale. */
export function tierFor(unitAmountCents: number): TierOrNone {
  if (unitAmountCents <= 0) return "none";
  if (unitAmountCents <= 300) return "A";
  if (unitAmountCents <= 500) return "B";
  return "none";
}

export type PricedItem = { sku: string; unitAmount: number };

export type Bundle = {
  tier: Tier;
  skus: string[];
  listCents: number;
  priceCents: number;
};

export type Quote = {
  bundles: Bundle[];
  /** Cards charged at their own list price (leftovers and ineligible cards). */
  leftovers: PricedItem[];
  subtotalCents: number;
  listTotalCents: number;
  savingsCents: number;
  /** Highest single list price in the cart; drives the envelope rule. */
  maxListCents: number;
};

const byPriceDescThenSku = (a: PricedItem, b: PricedItem) => b.unitAmount - a.unitAmount || a.sku.localeCompare(b.sku);

export function priceCart(items: PricedItem[]): Quote {
  const bundles: Bundle[] = [];
  const leftovers: PricedItem[] = [];

  for (const tier of ["A", "B"] as const) {
    const eligible = items.filter((i) => tierFor(i.unitAmount) === tier).sort(byPriceDescThenSku);
    const bundlePrice = BUNDLES[tier].priceCents;

    for (let i = 0; i < eligible.length; i += BUNDLE_SIZE) {
      const chunk = eligible.slice(i, i + BUNDLE_SIZE);
      const listCents = chunk.reduce((n, c) => n + c.unitAmount, 0);
      // Only a full group that actually saves money becomes a bundle; never charge more than list.
      if (chunk.length === BUNDLE_SIZE && listCents > bundlePrice) {
        bundles.push({ tier, skus: chunk.map((c) => c.sku), listCents, priceCents: bundlePrice });
      } else {
        leftovers.push(...chunk);
      }
    }
  }

  leftovers.push(...items.filter((i) => tierFor(i.unitAmount) === "none"));
  leftovers.sort(byPriceDescThenSku);

  const listTotalCents = items.reduce((n, i) => n + i.unitAmount, 0);
  const subtotalCents =
    bundles.reduce((n, b) => n + b.priceCents, 0) + leftovers.reduce((n, l) => n + l.unitAmount, 0);

  return {
    bundles,
    leftovers,
    subtotalCents,
    listTotalCents,
    savingsCents: listTotalCents - subtotalCents,
    maxListCents: items.reduce((m, i) => Math.max(m, i.unitAmount), 0),
  };
}

export type ShippingCode = "pickup" | "envelope" | "premium";

export type ShippingOption = {
  code: ShippingCode;
  amountCents: number;
  displayName: string;
};

/** Thresholds are strict greater-than, and are evaluated on the post-bundle subtotal. */
export function shippingOptions(subtotalCents: number, maxListCents: number): ShippingOption[] {
  const options: ShippingOption[] = [{ code: "pickup", amountCents: 0, displayName: "Local pickup (free)" }];

  if (maxListCents <= SHIPPING.envelope.hiddenAboveListCents) {
    const free = subtotalCents > SHIPPING.envelope.freeAboveCents;
    options.push({
      code: "envelope",
      amountCents: free ? 0 : SHIPPING.envelope.feeCents,
      displayName: free ? "Free envelope \u2014 untracked" : "Envelope \u2014 untracked",
    });
  }

  const freePremium = subtotalCents > SHIPPING.premium.freeAboveCents;
  options.push({
    code: "premium",
    amountCents: freePremium ? 0 : SHIPPING.premium.feeCents,
    displayName: freePremium ? "Free premium bubble mailer \u2014 tracked" : "Premium bubble mailer \u2014 tracked",
  });

  return options;
}

/** Cards still needed to complete the next bundle in each tier (for cart nudges). */
export function bundleNudges(items: PricedItem[]) {
  return (["A", "B"] as const).flatMap((tier) => {
    const have = items.filter((i) => tierFor(i.unitAmount) === tier).length;
    const remainder = have % BUNDLE_SIZE;
    return have > 0 && remainder > 0 ? [{ tier, label: BUNDLES[tier].label, need: BUNDLE_SIZE - remainder }] : [];
  });
}

/** The next free-shipping milestone for the cart's meter, or null once everything is free. */
export function nextFreeShipping(subtotalCents: number, maxListCents: number) {
  const envelopeAvailable = maxListCents <= SHIPPING.envelope.hiddenAboveListCents;
  if (envelopeAvailable && subtotalCents <= SHIPPING.envelope.freeAboveCents) {
    return { kind: "envelope" as const, thresholdCents: SHIPPING.envelope.freeAboveCents };
  }
  if (subtotalCents <= SHIPPING.premium.freeAboveCents) {
    return { kind: "premium" as const, thresholdCents: SHIPPING.premium.freeAboveCents };
  }
  return null;
}
