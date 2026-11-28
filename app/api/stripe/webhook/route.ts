import { revalidateTag } from "next/cache";
import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

/** Expire immediately: a webhook is the caller, so there is no user waiting on stale content. */
const refreshInventory = () => revalidateTag("inventory", { expire: 0 });

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!isStripeConfigured() || !secret) {
    return Response.json({ error: "Stripe webhooks are not configured." }, { status: 503 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch (err) {
    return Response.json({ error: `Invalid signature: ${(err as Error).message}` }, { status: 400 });
  }

  switch (event.type) {
    // Catalog changes made in the Stripe Dashboard or API show up on the site immediately.
    case "product.created":
    case "product.updated":
    case "product.deleted":
    case "price.created":
    case "price.updated":
    case "price.deleted":
      refreshInventory();
      break;

    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      if (session.payment_status === "paid") await fulfillOrder(stripe, session.id);
      break;
    }
    case "checkout.session.async_payment_failed":
      console.warn("[stripe] async payment failed", event.data.object.id);
      break;
  }

  return Response.json({ received: true });
}

/**
 * Must be idempotent: Stripe can deliver the same event more than once.
 * Every card is one-of-one, so a paid order archives each purchased product (active = false,
 * metadata.sold = "yes"). The site then shows the card as sold and drops it from listings.
 *
 * Still to build when going live: order confirmation email and a packing notification.
 */
async function fulfillOrder(stripe: Stripe, sessionId: string) {
  const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, { expand: ["data.price.product"] });

  for (const li of lineItems.data) {
    const product = li.price?.product;
    if (!product || typeof product === "string" || product.deleted) continue;

    if (product.metadata.sold === "yes" && product.metadata.sold_session && product.metadata.sold_session !== sessionId) {
      // Two shoppers paid for the same one-of-one card. Refund one of them.
      console.error(`[stripe] OVERSOLD: ${product.id} was already sold in ${product.metadata.sold_session}; also paid in ${sessionId}. Refund one order.`);
      continue;
    }
    if (!product.active && product.metadata.sold === "yes") continue;

    await stripe.products.update(product.id, {
      active: false,
      metadata: { sold: "yes", sold_session: sessionId, sold_at: new Date().toISOString() },
    });
    console.info("[stripe] marked sold", product.id, sessionId);
  }

  refreshInventory();
}
