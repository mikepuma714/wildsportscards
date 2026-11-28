import Link from "next/link";
import { Check } from "lucide-react";
import { filterCards } from "@/lib/inventory";
import { hrefWith } from "@/lib/inventory/filters";
import { leagueList } from "@/lib/leagues";
import { teamsForLeague } from "@/lib/teams";
import { GRADERS, type Card, type CardFilters } from "@/lib/types";

const PRICE_BANDS = [
  { label: "Under $5", min: undefined, max: 5 },
  { label: "$5 – $25", min: 5, max: 25 },
  { label: "$25 – $100", min: 25, max: 100 },
  { label: "$100 – $500", min: 100, max: 500 },
  { label: "$500+", min: 500, max: undefined },
];

type Props = {
  base: string;
  filters: CardFilters;
  cards: Card[];
  hideLeague?: boolean;
  hideTeam?: boolean;
};

export function FilterSidebar({ base, filters, cards, hideLeague, hideTeam }: Props) {
  const counter = (omit: Partial<CardFilters>) => {
    const pool = filterCards(cards, { ...filters, ...omit });
    return (pred: (c: Card) => boolean) => pool.filter(pred).length;
  };
  const leagueCount = counter({ league: undefined, team: undefined });
  const teamCount = counter({ team: undefined });
  const visibleTeams = (filters.league ? teamsForLeague(filters.league) : leagueList.flatMap((l) => teamsForLeague(l.slug)))
    .map((t) => ({ team: t, count: teamCount((c) => c.league === t.league && c.teamSlug === t.slug) }))
    .filter(({ team, count }) => count > 0 || filters.team === team.slug);
  const conditionCount = counter({ graded: undefined, grader: undefined });
  const graderCount = counter({ grader: undefined, graded: undefined });
  const priceCount = counter({ min: undefined, max: undefined });

  return (
    <div className="space-y-8">
      {!hideLeague && (
        <FilterGroup title="League">
          {leagueList.map((l) => (
            <FilterLink
              key={l.slug}
              href={hrefWith(base, filters, {
                league: filters.league === l.slug ? undefined : l.slug,
                team: undefined,
              })}
              active={filters.league === l.slug}
              label={l.name}
              count={leagueCount((c) => c.league === l.slug)}
            />
          ))}
        </FilterGroup>
      )}

      {!hideTeam && visibleTeams.length > 0 && (
        <FilterGroup title="Team" scroll>
          {visibleTeams.map(({ team, count }) => (
            <FilterLink
              key={`${team.league}/${team.slug}`}
              href={hrefWith(base, filters, {
                team: filters.team === team.slug ? undefined : team.slug,
                league: team.league,
              })}
              active={filters.team === team.slug}
              label={team.name}
              count={count}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Condition">
        <FilterLink
          href={hrefWith(base, filters, { graded: filters.graded === "graded" ? undefined : "graded" })}
          active={filters.graded === "graded"}
          label="Graded slabs"
          count={conditionCount((c) => !!c.grader)}
        />
        <FilterLink
          href={hrefWith(base, filters, { graded: filters.graded === "raw" ? undefined : "raw", grader: undefined })}
          active={filters.graded === "raw"}
          label="Raw / ungraded"
          count={conditionCount((c) => !c.grader)}
        />
      </FilterGroup>

      <FilterGroup title="Grading company">
        {GRADERS.map((g) => {
          const n = graderCount((c) => c.grader === g);
          if (!n && filters.grader !== g) return null;
          return (
            <FilterLink
              key={g}
              href={hrefWith(base, filters, {
                grader: filters.grader === g ? undefined : g,
                graded: filters.grader === g ? filters.graded : "graded",
              })}
              active={filters.grader === g}
              label={g}
              count={n}
            />
          );
        })}
      </FilterGroup>

      <FilterGroup title="Card type">
        <FilterLink
          href={hrefWith(base, filters, { rookie: !filters.rookie })}
          active={!!filters.rookie}
          label="Rookie cards (RC)"
          count={counter({ rookie: undefined })((c) => c.rookie)}
        />
        <FilterLink
          href={hrefWith(base, filters, { autograph: !filters.autograph })}
          active={!!filters.autograph}
          label="Autographs"
          count={counter({ autograph: undefined })((c) => c.autograph)}
        />
        <FilterLink
          href={hrefWith(base, filters, { numbered: !filters.numbered })}
          active={!!filters.numbered}
          label="Serial numbered"
          count={counter({ numbered: undefined })((c) => !!c.printRun)}
        />
      </FilterGroup>

      <FilterGroup title="Price">
        {PRICE_BANDS.map((b) => {
          const active = filters.min === b.min && filters.max === b.max;
          return (
            <FilterLink
              key={b.label}
              href={hrefWith(base, filters, active ? { min: undefined, max: undefined } : { min: b.min, max: b.max })}
              active={active}
              label={b.label}
              count={priceCount((c) => (b.min === undefined || c.price >= b.min) && (b.max === undefined || c.price <= b.max))}
            />
          );
        })}
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children, scroll }: { title: string; children: React.ReactNode; scroll?: boolean }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink/50">{title}</h3>
      <ul className={`space-y-1 ${scroll ? "max-h-64 overflow-y-auto pr-1" : ""}`}>{children}</ul>
    </div>
  );
}

function FilterLink({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        rel="nofollow"
        className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition ${
          active ? "bg-pine-50 font-semibold text-pine-800" : "text-ink/75 hover:bg-ink/5"
        } ${!active && count === 0 ? "pointer-events-none opacity-40" : ""}`}
      >
        <span
          className={`grid size-4 shrink-0 place-items-center rounded border ${
            active ? "border-pine-600 bg-pine-600 text-white" : "border-ink/25 bg-white"
          }`}
        >
          {active && <Check className="size-3" strokeWidth={3} />}
        </span>
        <span className="flex-1">{label}</span>
        <span className="text-xs tabular-nums text-ink/40">{count}</span>
      </Link>
    </li>
  );
}
