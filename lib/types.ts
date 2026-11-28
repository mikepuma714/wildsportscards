export const SPORTS = ["baseball", "basketball", "football", "hockey", "soccer"] as const;
export type Sport = (typeof SPORTS)[number];

export const GRADERS = ["PSA", "BGS", "SGC", "CGC"] as const;
export type Grader = (typeof GRADERS)[number];

export type Card = {
  sku: string;
  slug: string;
  title: string;
  player: string;
  team: string;
  sport: Sport;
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
  quantity: number;
  images: string[];
  description: string;
  featured: boolean;
  listedAt: string;
  tags: string[];
};

export type SortKey = "newest" | "price-asc" | "price-desc" | "year-desc" | "year-asc";

export type CardFilters = {
  q?: string;
  sport?: Sport;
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
