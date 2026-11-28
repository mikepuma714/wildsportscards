import { cacheLife, cacheTag } from "next/cache";
import { slugify } from "../format";
import { isStripeConfigured } from "../stripe";
import type { Card, CardFilters, League } from "../types";
import { parseCsv, rowToCard } from "./csv";
import { normalizeCard, type CardInput } from "./normalize";
import { sampleCards } from "./sample-data";
import { loadStripeInputs } from "./stripe";

export const INVENTORY_REVALIDATE_SECONDS = 300;

/**
 * Source order: Stripe products (production), then a published Google Sheet CSV,
 * then built-in sample cards (local development only).
 */
async function loadInputs(): Promise<CardInput[]> {
  try {
    if (isStripeConfigured()) return await loadStripeInputs();

    const url = process.env.INVENTORY_CSV_URL;
    if (!url) return sampleCards;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Inventory fetch failed: ${res.status}`);
    const rows = parseCsv(await res.text());
    const cards = rows.map(rowToCard).filter((c): c is CardInput => c !== null);
    if (cards.length === 0) throw new Error("Inventory sheet returned no valid rows");
    return cards;
  } catch (error) {
    console.error("[inventory] failed to load inventory:", error);
    // With Stripe configured, never show sample cards to real shoppers.
    if (isStripeConfigured()) throw error;
    return sampleCards;
  }
}

export async function getAllCards(): Promise<Card[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: INVENTORY_REVALIDATE_SECONDS, expire: 86400 });
  cacheTag("inventory");
  const inputs = await loadInputs();
  return inputs.map(normalizeCard).sort((a, b) => b.listedAt.localeCompare(a.listedAt));
}

export async function getAvailableCards() {
  return (await getAllCards()).filter((c) => c.quantity > 0);
}

export async function getCardBySlug(slug: string) {
  return (await getAllCards()).find((c) => c.slug === slug);
}

/** Pinned cards (featured metadata) first, then the most expensive available cards. */
export async function getFeaturedCards(limit = 8) {
  const cards = await getAvailableCards();
  const byPrice = cards.toSorted((a, b) => b.price - a.price);
  return [...byPrice.filter((c) => c.featured), ...byPrice.filter((c) => !c.featured)].slice(0, limit);
}

export async function getNewArrivals(limit = 8) {
  return (await getAvailableCards()).slice(0, limit);
}

export async function getCardsByLeague(league: League) {
  return (await getAvailableCards()).filter((c) => c.league === league);
}

export async function getCardsByTeam(league: League, teamSlug: string) {
  return (await getAvailableCards()).filter((c) => c.league === league && c.teamSlug === teamSlug);
}

/** Number of cards for sale per team, keyed by `${league}/${teamSlug}`. */
export async function getTeamCounts() {
  const counts = new Map<string, number>();
  for (const c of await getAvailableCards()) {
    const key = `${c.league}/${c.teamSlug}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export async function getPlayers() {
  const map = new Map<string, { name: string; slug: string; league: League; team: string; count: number }>();
  for (const c of await getAvailableCards()) {
    const slug = slugify(c.player);
    const entry = map.get(slug) ?? { name: c.player, slug, league: c.league, team: c.team, count: 0 };
    entry.count++;
    map.set(slug, entry);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export async function getCardsByPlayer(playerSlug: string) {
  return (await getAllCards()).filter((c) => slugify(c.player) === playerSlug);
}

export async function getRelatedCards(card: Card, limit = 4) {
  const pool = (await getAvailableCards()).filter((c) => c.slug !== card.slug);
  const score = (c: Card) =>
    (c.player === card.player ? 5 : 0) +
    (c.teamSlug === card.teamSlug ? 3 : 0) +
    (c.league === card.league ? 2 : 0) +
    (c.set === card.set ? 2 : 0) +
    (c.rookie === card.rookie ? 1 : 0) +
    (c.grader === card.grader ? 1 : 0);
  return pool.sort((a, b) => score(b) - score(a)).slice(0, limit);
}

export function filterCards(cards: Card[], f: CardFilters) {
  const terms = f.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  let result = cards.filter((c) => {
    if (f.league && c.league !== f.league) return false;
    if (f.team && c.teamSlug !== f.team) return false;
    if (f.player && slugify(c.player) !== f.player) return false;
    if (f.graded === "graded" && !c.grader) return false;
    if (f.graded === "raw" && c.grader) return false;
    if (f.grader && c.grader !== f.grader) return false;
    if (f.rookie && !c.rookie) return false;
    if (f.autograph && !c.autograph) return false;
    if (f.numbered && !c.printRun) return false;
    if (f.min !== undefined && c.price < f.min) return false;
    if (f.max !== undefined && c.price > f.max) return false;
    if (terms.length) {
      const haystack = `${c.title} ${c.team} ${c.league} ${c.tags.join(" ")}`.toLowerCase();
      if (!terms.every((t) => haystack.includes(t))) return false;
    }
    return true;
  });

  switch (f.sort) {
    case "price-asc":
      result = result.toSorted((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = result.toSorted((a, b) => b.price - a.price);
      break;
    case "year-desc":
      result = result.toSorted((a, b) => b.year - a.year);
      break;
    case "year-asc":
      result = result.toSorted((a, b) => a.year - b.year);
      break;
  }
  return result;
}

export { gradeLabel } from "./normalize";
