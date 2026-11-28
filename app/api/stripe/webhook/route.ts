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

/** Prefer the explicit SKU list; fall back to the bundle and leftover lists. */
function skusFromSession(session: Stripe.Checkout.Session) {
  const m = session.metadata ?? {};
  const explicit = (m.skus ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (explicit.length) return explicit;
  const fromParts = [...(m.bundle_skus ?? "").split(/[,+]/), ...(m.leftover_skus ?? "").split(",")];
  return fromParts.map((x) => x.trim()).filter(Boolean);
}

/**
 * Must be idempotent: Stripe can deliver the same event more than once, and both
 * checkout.session.completed and async_payment_succeeded can fire for one order.
 *
 * Every card is one-of-one. A paid order deactivates each purchased product (active = false) and
 * tags it sold, so the site shows it as Sold and no one else can buy it.
 *
 * Double-sell: two shoppers can both get a Checkout Session before either pays. If any card in a paid
 * order was already taken by a different order (or archived by hand), the whole payment is refunded,
 * because a bundle can't be split, and nothing is deactivated.
 */
async function fulfillOrder(stripe: Stripe, sessionId: string) {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const skus = skusFromSession(session);
  if (!skus.length) {
    console.error(`[stripe] paid session ${sessionId} has no skus metadata; cannot mark cards sold`);
    return;
  }

  const products = await Promise.all(skus.map((sku) => stripe.products.retrieve(sku)));
  const takenElsewhere = products.filter((p) => !p.active && p.metadata.sold_session !== sessionId);

  if (takenElsewhere.length) {
    const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
    console.error(
      `[stripe] OVERSOLD: ${takenElsewhere.map((p) => p.id).join(", ")} already sold; refunding session ${sessionId}`,
    );
    if (paymentIntent) {
      try {
        await stripe.refunds.create(
          { payment_intent: paymentIntent, reason: "requested_by_customer", metadata: { oversold: takenElsewhere.map((p) => p.id).join(","), session: sessionId } },
          { idempotencyKey: `oversold-refund-${sessionId}` },
        );
      } catch (err) {
        // Already refunded (a redelivered event after the idempotency window) is fine; anything else needs a human.
        console.error(`[stripe] refund for oversold session ${sessionId} failed: ${(err as Error).message}`);
      }
    }
    return;
  }

  for (const product of products) {
    if (!product.active) continue; // already deactivated by this same session
    await stripe.products.update(product.id, {
      active: false,
      metadata: { sold: "yes", sold_session: sessionId, sold_at: new Date().toISOString() },
    });
    console.info("[stripe] marked sold", product.id, sessionId);
  }

  refreshInventory();
}
