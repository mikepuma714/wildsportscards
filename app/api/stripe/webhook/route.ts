import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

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
 * Next steps when going live: decrement quantity in the inventory sheet,
 * send the order confirmation email, and notify the packing team.
 */
async function fulfillOrder(stripe: Stripe, sessionId: string) {
  const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, { expand: ["data.price.product"] });
  const skus = lineItems.data.map((li) => {
    const product = li.price?.product as Stripe.Product | undefined;
    return { sku: product?.metadata.sku, qty: li.quantity };
  });
  console.info("[stripe] fulfilling order", sessionId, skus);
}
