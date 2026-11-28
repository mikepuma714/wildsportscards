import { GRADERS, SPORTS, type CardFilters, type Grader, type SortKey, type Sport } from "../types";

export type RawParams = Record<string, string | string[] | undefined>;

const SORTS: SortKey[] = ["newest", "price-asc", "price-desc", "year-desc", "year-asc"];

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v?: string) => (v && Number.isFinite(Number(v)) ? Number(v) : undefined);

export function parseFilters(params: RawParams): CardFilters {
  const sport = first(params.sport);
  const grader = first(params.grader)?.toUpperCase();
  const graded = first(params.graded);
  const sort = first(params.sort) as SortKey;
  return {
    q: first(params.q)?.trim() || undefined,
    sport: SPORTS.includes(sport as Sport) ? (sport as Sport) : undefined,
    player: first(params.player) || undefined,
    graded: graded === "graded" || graded === "raw" ? graded : undefined,
    grader: GRADERS.includes(grader as Grader) ? (grader as Grader) : undefined,
    rookie: first(params.rookie) === "1",
    autograph: first(params.autograph) === "1",
    numbered: first(params.numbered) === "1",
    min: num(first(params.min)),
    max: num(first(params.max)),
    sort: SORTS.includes(sort) ? sort : "newest",
  };
}

export function toSearchParams(f: CardFilters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.sport) p.set("sport", f.sport);
  if (f.player) p.set("player", f.player);
  if (f.graded) p.set("graded", f.graded);
  if (f.grader) p.set("grader", f.grader);
  if (f.rookie) p.set("rookie", "1");
  if (f.autograph) p.set("autograph", "1");
  if (f.numbered) p.set("numbered", "1");
  if (f.min !== undefined) p.set("min", String(f.min));
  if (f.max !== undefined) p.set("max", String(f.max));
  if (f.sort && f.sort !== "newest") p.set("sort", f.sort);
  return p;
}

export function hrefWith(base: string, current: CardFilters, patch: Partial<CardFilters>) {
  const qs = toSearchParams({ ...current, ...patch }).toString();
  return qs ? `${base}?${qs}` : base;
}

export function activeFilterCount(f: CardFilters) {
  return [f.q, f.sport, f.player, f.graded, f.grader, f.rookie, f.autograph, f.numbered, f.min ?? f.max].filter(
    Boolean,
  ).length;
}
