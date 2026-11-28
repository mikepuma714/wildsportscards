export const LEAGUES = ["mlb", "nfl"] as const;
export type League = (typeof LEAGUES)[number];

export const GRADERS = ["PSA", "BGS", "SGC", "CGC"] as const;
export type Grader = (typeof GRADERS)[number];

export type Card = {
  sku: string;
  slug: string;
  title: string;
  player: string;
  /** Display name, e.g. "Buffalo Bills". */
  team: string;
  /** URL slug, e.g. "buffalo-bills". Matches `lib/teams.ts`. */
  teamSlug: string;
  league: League;
  year: number;
  brand: string;
  set: string;
  cardNumber: string;
  variant?: string;
  /** Print run, e.g. 99 for a card numbered /99. */
  printRun?: number;
  serialNumber?: number;
  rookie: boolean;
  autograph: boolean;
  memorabilia: boolean;
  grader?: Grader;
  grade?: string;
  certNumber?: string;
  rawCondition?: string;
  price: number;
  compareAtPrice?: number;
  /** 0 means sold. Stripe-sourced cards are one-of-one (1 or 0). */
  quantity: number;
  images: string[];
  description: string;
  featured: boolean;
  listedAt: string;
  tags: string[];
  /** Set when the card comes from Stripe; checkout uses these. */
  stripeProductId?: string;
  stripePriceId?: string;
};

export type SortKey = "newest" | "price-asc" | "price-desc" | "year-desc" | "year-asc";

export type CardFilters = {
  q?: string;
  league?: League;
  team?: string;
  player?: string;
  graded?: "graded" | "raw";
  grader?: Grader;
  rookie?: boolean;
  autograph?: boolean;
  numbered?: boolean;
  min?: number;
  max?: number;
  sort?: SortKey;
};
