import "server-only";
import fs from "node:fs";
import path from "node:path";
import type Stripe from "stripe";
import { getStripe } from "../stripe";
import { getTeam } from "../teams";
import { GRADERS, LEAGUES, type Grader, type League } from "../types";
import type { CardInput } from "./normalize";

/**
 * Stripe is the inventory source of truth. Each Stripe product is one card:
 *  - product.id        -> SKU (e.g. BUF-0001)
 *  - product.name      -> listing title
 *  - default_price     -> price
 *  - product.images    -> photos
 *  - product.metadata  -> league_slug, team_slug, player, year, brand, set, card_number,
 *                         parallel, serial, rookie, graded, grader, grade, cert_number,
 *                         condition_estimate, autograph, memorabilia, featured
 * Active products are for sale. Products archived by the webhook after a purchase carry
 * metadata.sold = "yes" and are kept as "Sold" pages. Other archived products are ignored.
 */
export async function loadStripeInputs(): Promise<CardInput[]> {
  const stripe = getStripe();
  const inputs: CardInput[] = [];

  for await (const product of stripe.products.list({ limit: 100, expand: ["data.default_price"] })) {
    const card = productToCard(product);
    if (card) inputs.push(card);
  }
  return inputs;
}

const truthy = (v?: string) => /^(y|yes|true|1|x)$/i.test(v?.trim() ?? "");

function parseLeague(m: Stripe.Metadata): League | undefined {
  const raw = (m.league_slug ?? m.league ?? m.sport ?? m.category_path?.split("/")[0] ?? "").toLowerCase().trim();
  return LEAGUES.find((l) => l === raw);
}

/** "296/299" -> 296 of 299, "?/599 (partly legible)" -> print run 599 only. */
function parseSerial(serial?: string, name?: string) {
  const m = serial?.match(/(\d+|\?)\s*\/\s*(\d+)/);
  if (m) return { serialNumber: m[1] === "?" ? undefined : Number(m[1]), printRun: Number(m[2]) };
  const fromName = name?.match(/\s\/(\d+)\b/);
  return fromName ? { serialNumber: undefined, printRun: Number(fromName[1]) } : {};
}

const CONDITIONS: Record<string, string> = {
  M: "Mint",
  NM: "Near Mint",
  "NM-": "Near Mint (slightly worn)",
  EX: "Excellent",
  VG: "Very Good",
};

function parseCondition(estimate?: string) {
  if (!estimate) return undefined;
  const cleaned = estimate.replace(/\(.*?\)/g, "").replace(/^estimated\s+/i, "").trim();
  return CONDITIONS[cleaned.toUpperCase()] ?? (cleaned || undefined);
}

function localPhoto(sku: string) {
  const file = `${sku}_front.jpg`;
  try {
    return fs.existsSync(path.join(process.cwd(), "public", "cards", file)) ? [`/cards/${file}`] : [];
  } catch {
    return [];
  }
}

function productToCard(product: Stripe.Product): CardInput | null {
  const m = product.metadata ?? {};
  const sold = !product.active;
  if (sold && !truthy(m.sold)) return null;

  const league = parseLeague(m);
  const price = typeof product.default_price === "object" && product.default_price;
  if (!league || !price || price.unit_amount == null) {
    console.warn(`[inventory] skipping Stripe product ${product.id}: needs league_slug (mlb/nfl) and a default price`);
    return null;
  }
  if (price.currency !== "usd" || price.type !== "one_time") {
    console.warn(`[inventory] skipping Stripe product ${product.id}: default price must be a one-time USD price`);
    return null;
  }

  const teamSlug = (m.team_slug ?? m.category_path?.split("/")[1] ?? "").trim();
  const known = getTeam(league, teamSlug);
  if (!teamSlug) {
    console.warn(`[inventory] skipping Stripe product ${product.id}: missing team_slug`);
    return null;
  }
  if (!known) console.warn(`[inventory] ${product.id} has unknown team_slug "${teamSlug}"; no team page will exist for it`);

  const grader = m.grader?.toUpperCase() as Grader | undefined;
  const graded = truthy(m.graded) && grader && GRADERS.includes(grader);
  const variant = m.parallel
    ?.replace(/\(.*?\)/g, "")
    .replace(/-\s*tentative/i, "")
    .trim();

  return {
    sku: product.id,
    title: product.name,
    description: product.description
      ? `${product.description} Ships within 1–2 business days in secure packaging.`
      : undefined,
    player: m.player ?? "",
    team: known?.name ?? m.team ?? teamSlug,
    teamSlug,
    league,
    year: Number(m.year) || new Date(product.created * 1000).getFullYear(),
    brand: m.brand ?? "",
    set: m.set ?? "",
    cardNumber: m.card_number ?? "",
    variant: variant && !/^base\b/i.test(variant) ? variant : undefined,
    ...parseSerial(m.serial, product.name),
    rookie: truthy(m.rookie),
    autograph: truthy(m.autograph),
    memorabilia: truthy(m.memorabilia),
    grader: graded ? grader : undefined,
    grade: graded ? m.grade : undefined,
    certNumber: graded ? m.cert_number : undefined,
    rawCondition: graded ? undefined : parseCondition(m.condition_estimate),
    price: price.unit_amount / 100,
    quantity: sold ? 0 : 1,
    images: product.images.length ? product.images : localPhoto(product.id),
    featured: truthy(m.featured),
    listedAt: new Date(product.created * 1000).toISOString().slice(0, 10),
    tags: [m.subset, m.parallel && !/^base/i.test(m.parallel) ? "parallel" : undefined].filter(
      (t): t is string => Boolean(t) && !/^base$/i.test(t as string),
    ),
    stripeProductId: product.id,
    stripePriceId: price.id,
  };
}
