import { encodeItems, parseCheckoutItems, resolveCheckoutLines, verifyLiveStock } from "@/lib/checkout";
import { cardImage } from "@/lib/images";
import { absoluteUrl, site } from "@/lib/site";
import { getStripe, isStripeConfigured, STRIPE_INTEGRATION_ID } from "@/lib/stripe";

export async function POST(req: Request) {
  const items = parseCheckoutItems(await req.json().catch(() => null));
  if (!items) return Response.json({ error: "Your cart is empty." }, { status: 400 });

  const resolved = await resolveCheckoutLines(items);
  const live = isStripeConfigured() && !resolved.problems.length ? await verifyLiveStock(resolved.lines) : null;
  const lines = live?.lines ?? resolved.lines;
  const problems = [...resolved.problems, ...(live?.problems ?? [])];
  if (problems.length || !lines.length) {
    return Response.json({ error: problems.join(" ") || "Your cart is empty." }, { status: 409 });
  }

  const purchased = encodeItems(lines.map((l) => ({ slug: l.card.slug, qty: l.qty })));

  if (!isStripeConfigured()) {
    return Response.json({ url: `/checkout/demo?items=${encodeURIComponent(purchased)}` });
  }

  const origin = req.headers.get("origin") ?? site.url;
  const subtotalCents = lines.reduce((n, l) => n + (l.unitAmount ?? Math.round(l.card.price * 100)) * l.qty, 0);
  const freeShipping = subtotalCents >= site.shipping.freeThreshold * 100;
  const publicImages = site.url.startsWith("https://");

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    integration_identifier: STRIPE_INTEGRATION_ID,
    // Stripe-sourced cards are charged with their real Stripe price; cards from other sources use inline price data.
    line_items: lines.map(({ card, qty, priceId }) =>
      priceId
        ? { price: priceId, quantity: qty }
        : {
            quantity: qty,
            price_data: {
              currency: "usd",
              unit_amount: Math.round(card.price * 100),
              product_data: {
                name: card.title.slice(0, 250),
                description: card.grader ? `${card.grader} ${card.grade} · Cert ${card.certNumber ?? "n/a"}` : "Raw card",
                images: publicImages ? [absoluteUrl(cardImage(card))] : undefined,
                metadata: { sku: card.sku, slug: card.slug },
              },
            },
          },
    ),
    shipping_address_collection: { allowed_countries: [...site.shipping.countries] },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: freeShipping ? "Free tracked shipping" : "Standard tracked shipping",
          fixed_amount: { amount: freeShipping ? 0 : Math.round(site.shipping.standardRate * 100), currency: "usd" },
          delivery_estimate: {
            minimum: { unit: "business_day", value: 3 },
            maximum: { unit: "business_day", value: 7 },
          },
        },
      },
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: "Priority insured shipping",
          fixed_amount: { amount: Math.round(site.shipping.priorityRate * 100), currency: "usd" },
          delivery_estimate: {
            minimum: { unit: "business_day", value: 2 },
            maximum: { unit: "business_day", value: 3 },
          },
        },
      },
    ],
    allow_promotion_codes: true,
    metadata: { items: purchased.slice(0, 500) },
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&items=${encodeURIComponent(purchased)}`,
    cancel_url: `${origin}/cart`,
  });

  return Response.json({ url: session.url });
}
