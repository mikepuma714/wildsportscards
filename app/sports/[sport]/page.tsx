import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Lightbulb } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { CatalogSkeleton, CatalogView } from "@/components/shop/catalog-view";
import { PageSkeleton } from "@/components/skeletons";
import { getAllPosts } from "@/lib/blog";
import { getCardsBySport, getPlayers } from "@/lib/inventory";
import { parseFilters } from "@/lib/inventory/filters";
import { isSport } from "@/lib/inventory/normalize";
import { itemListJsonLd } from "@/lib/jsonld";
import { sportInfo } from "@/lib/sports";
import { SPORTS } from "@/lib/types";

export function generateStaticParams() {
  return SPORTS.map((sport) => ({ sport }));
}

export async function generateMetadata(props: PageProps<"/sports/[sport]">): Promise<Metadata> {
  const { sport } = await props.params;
  if (!isSport(sport)) return {};
  const info = sportInfo[sport];
  return {
    title: `${info.name} Cards for Sale — Graded ${info.league} Rookies & Autos`,
    description: info.intro,
    alternates: { canonical: `/sports/${sport}` },
    openGraph: { title: `${info.name} Cards for Sale | Wild Sports Cards`, description: info.intro },
  };
}

export default function SportPage(props: PageProps<"/sports/[sport]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SportContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function SportContent(props: Pick<PageProps<"/sports/[sport]">, "params" | "searchParams">) {
  const { sport } = await props.params;
  if (!isSport(sport)) notFound();
  const info = sportInfo[sport];
  const [cards, players, posts] = await Promise.all([getCardsBySport(sport), getPlayers(), getAllPosts()]);
  const sportPlayers = players.filter((p) => p.sport === sport).slice(0, 12);
  const sportPosts = posts.filter((p) => p.sport === sport || !p.sport).slice(0, 3);

  return (
    <>
      <JsonLd data={itemListJsonLd(`${info.name} cards for sale`, `/sports/${sport}`, cards)} />
      <section
        className="text-white"
        style={{ backgroundImage: `linear-gradient(140deg, ${info.colors[0]}, ${info.colors[1]})` }}
      >
        <div className="container-page relative overflow-hidden py-14">
          <span className="pointer-events-none absolute -right-6 -top-10 font-display text-[14rem] font-extrabold uppercase italic leading-none text-white/10">
            {info.league.split(" ")[0]}
          </span>
          <div className="[&_a]:text-white/70 [&_a:hover]:text-white [&_nav]:text-white/60 [&_span]:text-white">
            <Breadcrumbs items={[{ name: "Shop", href: "/shop" }, { name: info.headline, href: `/sports/${sport}` }]} />
          </div>
          <h1 className="relative mt-6 font-display text-6xl font-extrabold uppercase italic sm:text-7xl">
            {info.headline}
          </h1>
          <p className="relative mt-4 max-w-2xl text-lg text-white/80">{info.intro}</p>
          {sportPlayers.length > 0 && (
            <div className="relative mt-8 flex flex-wrap gap-2">
              {sportPlayers.map((p) => (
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
        <Suspense fallback={<CatalogSkeleton />}>
          <SportResults sport={sport} searchParams={props.searchParams} />
        </Suspense>
      </div>

      <section className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-pine-600">Buyer&apos;s notes</p>
          <h2 className="mt-1 font-display text-4xl font-extrabold uppercase italic">
            Buying {info.name.toLowerCase()} cards
          </h2>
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

      {sportPosts.length > 0 && (
        <section className="container-page py-8">
          <h2 className="font-display text-4xl font-extrabold uppercase italic">From the journal</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {sportPosts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

async function SportResults({
  sport,
  searchParams,
}: { sport: (typeof SPORTS)[number] } & Pick<PageProps<"/sports/[sport]">, "searchParams">) {
  const [cards, params] = await Promise.all([getCardsBySport(sport), searchParams]);
  const filters = { ...parseFilters(params), sport };
  return <CatalogView base={`/sports/${sport}`} cards={cards} filters={filters} hideSport />;
}
