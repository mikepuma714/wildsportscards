import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostCard } from "@/components/blog/post-card";
import { PageSkeleton } from "@/components/skeletons";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductGrid } from "@/components/product/product-card";
import { getAllPosts } from "@/lib/blog";
import { formatPrice } from "@/lib/format";
import { getCardsByPlayer, getPlayers } from "@/lib/inventory";
import { itemListJsonLd } from "@/lib/jsonld";
import { leagueInfo } from "@/lib/leagues";
import { getTeam } from "@/lib/teams";

export async function generateStaticParams() {
  return (await getPlayers()).map((p) => ({ player: p.slug }));
}

async function load(slug: string) {
  const cards = await getCardsByPlayer(slug);
  if (!cards.length) return null;
  const { player, team, league, teamSlug } = cards[0];
  return { cards, player, team, league, teamSlug, available: cards.filter((c) => c.quantity > 0) };
}

export async function generateMetadata(props: PageProps<"/players/[player]">): Promise<Metadata> {
  const data = await load((await props.params).player);
  if (!data) return {};
  const title = `${data.player} Cards for Sale — Rookies, Graded & Autos`;
  const description = `Shop ${data.player} ${data.team} cards at Wild Sports Cards: ${data.available.length} in stock including rookie cards, graded slabs, autographs, and numbered parallels.`;
  return { title, description, alternates: { canonical: `/players/${(await props.params).player}` }, openGraph: { title, description } };
}

export default function PlayerPage(props: PageProps<"/players/[player]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlayerContent params={props.params} />
    </Suspense>
  );
}

async function PlayerContent({ params }: Pick<PageProps<"/players/[player]">, "params">) {
  const { player: slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { cards, player, team, league, teamSlug, available } = data;
  const info = leagueInfo[league];
  const teamPage = getTeam(league, teamSlug);
  const posts = (await getAllPosts()).filter((p) => p.player === slug);
  const prices = available.map((c) => c.price);

  return (
    <div className="container-page py-10">
      <JsonLd
        data={itemListJsonLd(`${player} cards for sale`, `/players/${slug}`, available, {
          "@type": "Person",
          name: player,
          memberOf: { "@type": "SportsTeam", name: team, sport: info.sport },
        })}
      />
      <Breadcrumbs
        items={[
          { name: info.headline, href: `/${league}` },
          ...(teamPage ? [{ name: teamPage.name, href: `/${league}/${teamPage.slug}` }] : []),
          { name: player, href: `/players/${slug}` },
        ]}
      />
      <header className="mt-6 mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-pine-600">
            {team} · {info.name}
          </p>
          <h1 className="mt-1 font-display text-5xl font-extrabold uppercase italic sm:text-6xl">{player} cards</h1>
          <p className="mt-3 max-w-2xl text-ink/70">
            Shop {player} trading cards, including rookie cards, graded slabs, and autographs. Every card ships fast in
            secure, tracked packaging.
          </p>
        </div>
        {prices.length > 0 && (
          <dl className="flex gap-6 rounded-2xl border border-ink/10 bg-white px-6 py-4 text-sm">
            <div>
              <dt className="text-ink/50">In stock</dt>
              <dd className="text-xl font-bold">{available.length}</dd>
            </div>
            <div>
              <dt className="text-ink/50">From</dt>
              <dd className="text-xl font-bold">{formatPrice(Math.min(...prices))}</dd>
            </div>
            <div>
              <dt className="text-ink/50">Rookies</dt>
              <dd className="text-xl font-bold">{available.filter((c) => c.rookie).length}</dd>
            </div>
          </dl>
        )}
      </header>

      <ProductGrid cards={cards} priorityCount={4} />

      {posts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-4xl font-extrabold uppercase italic">{player} guides</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <p className="mt-16 text-sm text-ink/60">
        Looking for more?{" "}
        <Link
          href={teamPage ? `/${league}/${teamPage.slug}` : `/${league}`}
          className="font-semibold text-pine-700 hover:underline"
        >
          Browse all {teamPage ? teamPage.name : info.name} cards
        </Link>{" "}
        or{" "}
        <Link href="/players" className="font-semibold text-pine-700 hover:underline">
          shop by player
        </Link>
        .
      </p>
    </div>
  );
}
