import type Stripe from "stripe";
import { BUNDLES } from "@/lib/pricing";
import { encodeSkus, parseSkus, quoteSkus } from "@/lib/checkout";
import { site } from "@/lib/site";
import { getStripe, isStripeConfigured, STRIPE_INTEGRATION_ID } from "@/lib/stripe";

const PICKUP_MESSAGE =
  "For local pickup, enter your contact address. We'll arrange pickup after the order. A phone number helps us coordinate.";

export async function POST(req: Request) {
  const skus = parseSkus(await req.json().catch(() => null));
  if (!skus) return Response.json({ error: "Your cart is empty." }, { status: 400 });

  const result = await quoteSkus(skus);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });

  if (!isStripeConfigured()) {
    return Response.json({ url: `/checkout/demo?skus=${encodeURIComponent(encodeSkus(skus))}` });
  }

  const { cards, quote, shipping } = result;
  const byId = new Map(cards.map((c) => [c.sku, c]));
  const origin = req.headers.get("origin") ?? site.url;

  // One inline-priced line per bundle (never attached to an existing card product), and each
  // leftover card at its own Stripe price. Quantity is always 1: every card is one-of-one.
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
    ...quote.bundles.map((b): Stripe.Checkout.SessionCreateParams.LineItem => {
      const members = b.skus.map((sku) => byId.get(sku)!);
      const images = members.flatMap((m) => (m.image?.startsWith("https://") ? [m.image] : [])).slice(0, 3);
      return {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: b.priceCents,
          product_data: {
            name: `Bundle (${BUNDLES[b.tier].label}): ${members.map((m) => m.name).join(", ")}`.slice(0, 500),
            description: b.skus.join(", "),
            images: images.length ? images : undefined,
            metadata: { kind: "bundle", bundle_tier: b.tier, sku_list: b.skus.join(",") },
          },
        },
      };
    }),
    ...quote.leftovers.map((l): Stripe.Checkout.SessionCreateParams.LineItem => ({
      quantity: 1,
      price: byId.get(l.sku)!.priceId,
    })),
  ];

  const metadata = {
    skus: encodeSkus(skus).slice(0, 500),
    bundle_skus: quote.bundles.map((b) => b.skus.join("+")).join(",").slice(0, 500),
    leftover_skus: quote.leftovers.map((l) => l.sku).join(",").slice(0, 500),
    subtotal_cents: String(quote.subtotalCents),
  };

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    integration_identifier: STRIPE_INTEGRATION_ID,
    line_items: lineItems,
    // Pickup is first so it is pre-selected; a $0 rate also represents free shipping.
    shipping_options: shipping.map((s) => ({
      shipping_rate_data: {
        type: "fixed_amount" as const,
        display_name: s.displayName,
        fixed_amount: { amount: s.amountCents, currency: "usd" },
      },
    })),
    shipping_address_collection: { allowed_countries: [...site.shipping.countries] },
    phone_number_collection: { enabled: true },
    custom_text: { shipping_address: { message: PICKUP_MESSAGE } },
    customer_creation: "if_required",
    metadata,
    payment_intent_data: { metadata },
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&skus=${encodeURIComponent(encodeSkus(skus))}`,
    cancel_url: `${origin}/cart`,
  });

  return Response.json({ url: session.url });
}
