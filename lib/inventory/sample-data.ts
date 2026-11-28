import { getTeam } from "../teams";
import type { League } from "../types";
import type { CardInput } from "./normalize";

type Sample = Partial<CardInput> &
  Pick<CardInput, "sku" | "player" | "year" | "brand" | "set" | "cardNumber" | "price"> & {
    league: League;
    teamSlug: string;
  };

const make = (s: Sample): CardInput => ({
  team: getTeam(s.league, s.teamSlug)?.name ?? s.teamSlug,
  rookie: false,
  autograph: false,
  memorabilia: false,
  quantity: 1,
  listedAt: "2026-11-20",
  ...s,
});

// Local development fallback only. Production reads inventory from Stripe (see README).
export const sampleCards: CardInput[] = [
  make({ sku: "SAMPLE-001", league: "nfl", teamSlug: "buffalo-bills", player: "Josh Allen", year: 2018, brand: "Panini", set: "Prizm", cardNumber: "205", variant: "Silver Prizm", rookie: true, grader: "PSA", grade: "10", certNumber: "10000001", price: 2499, featured: true, listedAt: "2026-11-26" }),
  make({ sku: "SAMPLE-002", league: "nfl", teamSlug: "kansas-city-chiefs", player: "Patrick Mahomes", year: 2017, brand: "Panini", set: "Donruss Optic", cardNumber: "177", variant: "Rated Rookie", rookie: true, rawCondition: "Near Mint", price: 349, listedAt: "2026-11-25" }),
  make({ sku: "SAMPLE-003", league: "nfl", teamSlug: "buffalo-bills", player: "Keon Coleman", year: 2024, brand: "Panini", set: "Select", cardNumber: "153", variant: "Copper Prizm", printRun: 299, serialNumber: 296, rookie: true, rawCondition: "Near Mint", price: 3.49, listedAt: "2026-11-24" }),
  make({ sku: "SAMPLE-004", league: "nfl", teamSlug: "dallas-cowboys", player: "CeeDee Lamb", year: 2020, brand: "Panini", set: "Mosaic", cardNumber: "212", variant: "Pink Camo", rookie: true, rawCondition: "Near Mint", price: 89, listedAt: "2026-11-23" }),
  make({ sku: "SAMPLE-005", league: "nfl", teamSlug: "detroit-lions", player: "Jahmyr Gibbs", year: 2023, brand: "Panini", set: "Prizm", cardNumber: "351", rookie: true, grader: "PSA", grade: "9", certNumber: "10000005", price: 64, listedAt: "2026-11-22" }),
  make({ sku: "SAMPLE-006", league: "mlb", teamSlug: "los-angeles-dodgers", player: "Shohei Ohtani", year: 2018, brand: "Topps", set: "Chrome Update", cardNumber: "HMT1", variant: "Refractor", rookie: true, grader: "PSA", grade: "10", certNumber: "10000006", price: 899, featured: true, listedAt: "2026-11-21" }),
  make({ sku: "SAMPLE-007", league: "mlb", teamSlug: "new-york-yankees", player: "Aaron Judge", year: 2017, brand: "Topps", set: "Series 1", cardNumber: "287", rookie: true, rawCondition: "Near Mint", price: 129, listedAt: "2026-11-20" }),
  make({ sku: "SAMPLE-008", league: "mlb", teamSlug: "atlanta-braves", player: "Ronald Acuna Jr.", year: 2018, brand: "Topps", set: "Update", cardNumber: "US250", variant: "Gold", printRun: 2018, rookie: true, rawCondition: "Near Mint", price: 54, listedAt: "2026-11-19" }),
  make({ sku: "SAMPLE-009", league: "mlb", teamSlug: "baltimore-orioles", player: "Gunnar Henderson", year: 2023, brand: "Topps", set: "Chrome", cardNumber: "100", variant: "Blue Refractor", printRun: 150, serialNumber: 42, rookie: true, rawCondition: "Near Mint", price: 79, listedAt: "2026-11-18" }),
  make({ sku: "SAMPLE-010", league: "mlb", teamSlug: "philadelphia-phillies", player: "Bryce Harper", year: 2012, brand: "Topps", set: "Update", cardNumber: "US183", rookie: true, rawCondition: "Excellent", price: 19.99, quantity: 0, listedAt: "2026-11-10" }),
];
