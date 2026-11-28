import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { NewsletterForm } from "@/components/newsletter-form";
import { CatalogSkeleton, CatalogView } from "@/components/shop/catalog-view";
import { PageSkeleton } from "@/components/skeletons";
import { getCardsByTeam, getPlayers } from "@/lib/inventory";
import { parseFilters } from "@/lib/inventory/filters";
import { itemListJsonLd } from "@/lib/jsonld";
import { isLeague, leagueInfo } from "@/lib/leagues";
import { getTeam, teams } from "@/lib/teams";

export function generateStaticParams() {
  return teams.map((t) => ({ league: t.league, team: t.slug }));
}

export async function generateMetadata(props: PageProps<"/[league]/[team]">): Promise<Metadata> {
  const { league, team: teamSlug } = await props.params;
  if (!isLeague(league)) return {};
  const team = getTeam(league, teamSlug);
  if (!team) return {};
  const info = leagueInfo[league];
  const cards = await getCardsByTeam(league, teamSlug);
  const title = `${team.name} Cards for Sale — ${info.name} Rookies, Parallels & More`;
  const description = cards.length
    ? `Shop ${cards.length} ${team.name} ${info.name} ${cards.length === 1 ? "card" : "cards"} in stock at Wild Sports Cards, including rookies, numbered parallels, and star players. Ships in 1–2 business days.`
    : `${team.name} ${info.name} cards at Wild Sports Cards. New inventory is added regularly, so check back or join the newsletter for drops.`;
  return {
    title,
    description,
    alternates: { canonical: `/${league}/${teamSlug}` },
    openGraph: { title, description },
    // Teams with no inventory yet stay out of search results until stocked.
    robots: cards.length ? undefined : { index: false, follow: true },
  };
}

export default function TeamPage(props: PageProps<"/[league]/[team]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TeamContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function TeamContent(props: Pick<PageProps<"/[league]/[team]">, "params" | "searchParams">) {
  const { league, team: teamSlug } = await props.params;
  if (!isLeague(league)) notFound();
  const team = getTeam(league, teamSlug);
  if (!team) notFound();
  const info = leagueInfo[league];
  const [cards, players] = await Promise.all([getCardsByTeam(league, teamSlug), getPlayers()]);
  const teamPlayers = players.filter((p) => p.league === league && p.team === team.name).slice(0, 12);
  const divisionMates = teams.filter((t) => t.league === league && t.division === team.division && t.slug !== team.slug);
  const base = `/${league}/${teamSlug}`;

  return (
    <>
      <JsonLd
        data={itemListJsonLd(`${team.name} cards for sale`, base, cards, {
          "@type": "SportsTeam",
          name: team.name,
          sport: info.sport,
          memberOf: { "@type": "SportsOrganization", name: info.fullName },
        })}
      />
      <section
        className="text-white"
        style={{
          backgroundImage: `linear-gradient(140deg, color-mix(in srgb, ${team.colors[0]} 85%, black), color-mix(in srgb, ${team.colors[0]} 30%, black))`,
        }}
      >
        <div className="container-page relative overflow-hidden py-12">
          <span
            className="pointer-events-none absolute inset-y-0 right-0 w-2"
            style={{ backgroundColor: team.colors[1] }}
            aria-hidden
          />
          <div className="[&_a]:text-white/70 [&_a:hover]:text-white [&_nav]:text-white/60 [&_span]:text-white">
            <Breadcrumbs
              items={[
                { name: info.headline, href: `/${league}` },
                { name: team.name, href: base },
              ]}
            />
          </div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-white/70">
            {info.name} · {team.division}
          </p>
          <h1 className="mt-1 font-display text-6xl font-extrabold uppercase italic sm:text-7xl">{team.name} cards</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            Shop {team.name} trading cards: rookies, numbered parallels, and star players. Every card ships in{" "}
            1–2 business days in secure, tracked packaging.
          </p>
          {teamPlayers.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {teamPlayers.map((p) => (
                <Link
                  key={p.slug}
                  href={`/players/${p.slug}`}
                  className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium backdrop-blur transition hover:bg-white hover:text-ink"
                >
                  {p.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container-page py-10">
        {cards.length > 0 ? (
          <Suspense fallback={<CatalogSkeleton />}>
            <TeamResults league={league} team={teamSlug} searchParams={props.searchParams} />
          </Suspense>
        ) : (
          <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-ink/20 bg-white p-10 text-center">
            <p className="font-display text-3xl font-extrabold uppercase italic">No {team.name} cards yet</p>
            <p className="mt-2 text-sm text-ink/65">
              We add new {info.name} inventory regularly. Join the newsletter and we&apos;ll tell you when {team.name}{" "}
              cards drop.
            </p>
            <div className="mx-auto mt-6 max-w-sm">
              <NewsletterForm />
            </div>
          </div>
        )}
      </div>

      <section className="container-page pb-8">
        <h2 className="font-display text-2xl font-bold uppercase italic">More {team.division} teams</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {divisionMates.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/${t.league}/${t.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-medium transition hover:border-pine-500 hover:text-pine-700"
              >
                <span className="size-2.5 rounded-full" style={{ backgroundColor: t.colors[0] }} />
                {t.name}
              </Link>
            </li>
          ))}
          <li>
            <Link href={`/${league}`} className="inline-block px-2 py-1.5 text-sm font-semibold text-pine-700 hover:underline">
              All {info.name} teams →
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}

async function TeamResults({
  league,
  team,
  searchParams,
}: {
  league: "mlb" | "nfl";
  team: string;
} & Pick<PageProps<"/[league]/[team]">, "searchParams">) {
  const [cards, params] = await Promise.all([getCardsByTeam(league, team), searchParams]);
  const filters = { ...parseFilters(params), league, team };
  return <CatalogView base={`/${league}/${team}`} cards={cards} filters={filters} hideLeague hideTeam />;
}
