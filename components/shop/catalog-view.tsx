import Link from "next/link";
import { Suspense } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductGrid } from "@/components/product/product-card";
import { filterCards } from "@/lib/inventory";
import { activeFilterCount, hrefWith } from "@/lib/inventory/filters";
import { leagueInfo } from "@/lib/leagues";
import { teams } from "@/lib/teams";
import type { Card, CardFilters } from "@/lib/types";
import { FilterSidebar } from "./filter-sidebar";
import { SortSelect } from "./sort-select";

type Props = {
  base: string;
  cards: Card[];
  filters: CardFilters;
  hideLeague?: boolean;
  hideTeam?: boolean;
};

export function CatalogView({ base, cards, filters, hideLeague, hideTeam }: Props) {
  const results = filterCards(cards, filters);
  const chips = activeChips(base, filters, hideLeague, hideTeam);
  const activeCount = activeFilterCount(filters);

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <FilterSidebar base={base} filters={filters} cards={cards} hideLeague={hideLeague} hideTeam={hideTeam} />
        </div>
      </aside>

      <div>
        <form action={base} role="search" className="relative mb-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder="Search by player, team, set, year, or grade…"
            aria-label="Search cards"
            className="w-full rounded-full border border-ink/10 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
          />
        </form>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
          <p className="text-sm text-ink/60">
            <strong className="text-ink">{results.length}</strong> {results.length === 1 ? "card" : "cards"}
            {filters.q && (
              <>
                {" "}
                for <strong className="text-ink">&ldquo;{filters.q}&rdquo;</strong>
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <details className="group relative lg:hidden">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
                <SlidersHorizontal className="size-4" /> Filters
                {activeCount > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-pine-700 text-xs text-white">
                    {activeCount}
                  </span>
                )}
              </summary>
              <div className="absolute right-0 z-30 mt-2 max-h-[70vh] w-72 overflow-y-auto rounded-2xl border border-ink/10 bg-white p-5 shadow-2xl">
                <FilterSidebar base={base} filters={filters} cards={cards} hideLeague={hideLeague} hideTeam={hideTeam} />
              </div>
            </details>
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                scroll={false}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-white hover:bg-pine-800"
              >
                {chip.label} <X className="size-3" />
              </Link>
            ))}
            <Link href={base} className="text-xs font-medium text-ink/60 underline-offset-4 hover:underline">
              Clear all
            </Link>
          </div>
        )}

        <div className="mt-8">
          {results.length ? (
            <ProductGrid cards={results} priorityCount={4} />
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-white p-12 text-center">
              <p className="font-display text-3xl font-extrabold uppercase italic">No cards match… yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
                Try removing a filter, or join the newsletter and we&apos;ll let you know when new inventory drops.
              </p>
              <Link
                href={base}
                className="mt-6 inline-block rounded-full bg-pine-700 px-6 py-3 text-sm font-semibold text-white hover:bg-pine-800"
              >
                Clear filters
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function activeChips(base: string, f: CardFilters, hideLeague?: boolean, hideTeam?: boolean) {
  const chips: { label: string; href: string }[] = [];
  if (f.q) chips.push({ label: `“${f.q}”`, href: hrefWith(base, f, { q: undefined }) });
  if (f.league && !hideLeague)
    chips.push({ label: leagueInfo[f.league].name, href: hrefWith(base, f, { league: undefined, team: undefined }) });
  const team = f.team ? teams.find((t) => t.slug === f.team) : undefined;
  if (team && !hideTeam) chips.push({ label: team.name, href: hrefWith(base, f, { team: undefined }) });
  if (f.graded) chips.push({ label: f.graded === "graded" ? "Graded" : "Raw", href: hrefWith(base, f, { graded: undefined, grader: undefined }) });
  if (f.grader) chips.push({ label: f.grader, href: hrefWith(base, f, { grader: undefined }) });
  if (f.rookie) chips.push({ label: "Rookies", href: hrefWith(base, f, { rookie: false }) });
  if (f.autograph) chips.push({ label: "Autographs", href: hrefWith(base, f, { autograph: false }) });
  if (f.numbered) chips.push({ label: "Numbered", href: hrefWith(base, f, { numbered: false }) });
  if (f.min !== undefined || f.max !== undefined)
    chips.push({
      label: f.max === undefined ? `$${f.min}+` : f.min === undefined ? `Under $${f.max}` : `$${f.min}–$${f.max}`,
      href: hrefWith(base, f, { min: undefined, max: undefined }),
    });
  return chips;
}

export function CatalogSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      <div className="hidden space-y-3 lg:block">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-6 animate-pulse rounded bg-ink/5" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[5/7] animate-pulse rounded-2xl bg-ink/5" />
        ))}
      </div>
    </div>
  );
}
