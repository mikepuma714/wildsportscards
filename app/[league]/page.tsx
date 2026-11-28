import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Lightbulb } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductGrid } from "@/components/product/product-card";
import { PageSkeleton } from "@/components/skeletons";
import { getAllPosts } from "@/lib/blog";
import { getCardsByLeague, getTeamCounts } from "@/lib/inventory";
import { itemListJsonLd } from "@/lib/jsonld";
import { isLeague, leagueInfo } from "@/lib/leagues";
import { divisionsForLeague } from "@/lib/teams";
import { LEAGUES } from "@/lib/types";

export function generateStaticParams() {
  return LEAGUES.map((league) => ({ league }));
}

export async function generateMetadata(props: PageProps<"/[league]">): Promise<Metadata> {
  const { league } = await props.params;
  if (!isLeague(league)) return {};
  const info = leagueInfo[league];
  return {
    title: `${info.name} Cards for Sale — Shop Every ${info.name} Team`,
    description: info.intro,
    alternates: { canonical: `/${league}` },
    openGraph: { title: `${info.name} Cards for Sale | Wild Sports Cards`, description: info.intro },
  };
}

export default function LeaguePage(props: PageProps<"/[league]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LeagueContent params={props.params} />
    </Suspense>
  );
}

async function LeagueContent({ params }: Pick<PageProps<"/[league]">, "params">) {
  const { league } = await params;
  if (!isLeague(league)) notFound();
  const info = leagueInfo[league];
  const [cards, counts, posts] = await Promise.all([getCardsByLeague(league), getTeamCounts(), getAllPosts()]);
  const topCards = cards.toSorted((a, b) => b.price - a.price).slice(0, 4);
  const leaguePosts = posts.filter((p) => p.league === league || !p.league).slice(0, 3);

  return (
    <>
      <JsonLd data={itemListJsonLd(`${info.name} cards for sale`, `/${league}`, cards)} />
      <section
        className="text-white"
        style={{ backgroundImage: `linear-gradient(140deg, ${info.colors[0]}, ${info.colors[1]})` }}
      >
        <div className="container-page relative overflow-hidden py-14">
          <span className="pointer-events-none absolute -right-6 -top-10 font-display text-[14rem] font-extrabold uppercase italic leading-none text-white/10">
            {info.name}
          </span>
          <div className="[&_a]:text-white/70 [&_a:hover]:text-white [&_nav]:text-white/60 [&_span]:text-white">
            <Breadcrumbs items={[{ name: info.headline, href: `/${league}` }]} />
          </div>
          <h1 className="relative mt-6 font-display text-6xl font-extrabold uppercase italic sm:text-7xl">
            {info.headline}
          </h1>
          <p className="relative mt-4 max-w-2xl text-lg text-white/80">{info.intro}</p>
          <Link
            href={`/shop?league=${league}`}
            className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 font-bold text-ink transition hover:bg-gold-300"
          >
            Browse all {cards.length} {info.name} {cards.length === 1 ? "card" : "cards"} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {topCards.length > 0 && (
        <section className="container-page pt-14">
          <p className="text-sm font-semibold uppercase tracking-wider text-pine-600">Top shelf</p>
          <h2 className="mt-1 font-display text-4xl font-extrabold uppercase italic">Top {info.name} cards</h2>
          <div className="mt-8">
            <ProductGrid cards={topCards} />
          </div>
        </section>
      )}

      <section className="container-page py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-pine-600">Pick your team</p>
        <h2 className="mt-1 font-display text-4xl font-extrabold uppercase italic">Shop {info.name} cards by team</h2>
        <div className="mt-8 grid gap-10 md:grid-cols-2">
          {divisionsForLeague(league).map((d) => (
            <div key={d.name}>
              <h3 className="border-b border-ink/10 pb-2 font-display text-2xl font-bold uppercase italic">{d.name}</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {d.teams.map((t) => {
                  const count = counts.get(`${t.league}/${t.slug}`) ?? 0;
                  return (
                    <li key={t.slug}>
                      <Link
                        href={`/${t.league}/${t.slug}`}
                        className={`group flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition hover:border-pine-500 hover:shadow-md ${
                          count > 0 ? "border-ink/15" : "border-ink/5"
                        }`}
                      >
                        <span
                          className="h-8 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundImage: `linear-gradient(${t.colors[0]}, ${t.colors[1]})` }}
                        />
                        <span className={`flex-1 text-sm font-semibold ${count > 0 ? "" : "text-ink/55"}`}>{t.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                            count > 0 ? "bg-pine-50 text-pine-700" : "text-ink/35"
                          }`}
                        >
                          {count}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-pine-600">Buyer&apos;s notes</p>
          <h2 className="mt-1 font-display text-4xl font-extrabold uppercase italic">Buying {info.sport} cards</h2>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3">
          {info.buyingTips.map((tip) => (
            <li key={tip} className="rounded-2xl border border-ink/10 bg-white p-5 text-sm leading-relaxed text-ink/75">
              <Lightbulb className="mb-3 size-5 text-gold-500" />
              {tip}
            </li>
          ))}
        </ul>
      </section>

      {leaguePosts.length > 0 && (
        <section className="container-page py-8">
          <h2 className="font-display text-4xl font-extrabold uppercase italic">From the journal</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {leaguePosts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
