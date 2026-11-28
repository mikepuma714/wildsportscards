import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  // STRIPE_API_HOST is for local development only: it points the SDK at a mock Stripe server (see .env.example).
  const host = process.env.STRIPE_API_HOST;
  client ??= new Stripe(
    key,
    host ? { host, port: process.env.STRIPE_API_PORT ?? "12111", protocol: "http" } : undefined,
  );
  return client;
}

/** Tags sessions in the Stripe Dashboard so this checkout flow can be tracked. */
export const STRIPE_INTEGRATION_ID = "wildsportscards_storefront_qkvmrtza";
