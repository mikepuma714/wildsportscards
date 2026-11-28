import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getPlayers } from "@/lib/inventory";
import { sportList } from "@/lib/sports";

export const metadata: Metadata = {
  title: "Shop Sports Cards by Player",
  description:
    "Find cards of your favorite athletes. Browse every player in stock at Wild Sports Cards across baseball, basketball, football, hockey, and soccer.",
  alternates: { canonical: "/players" },
};

export default async function PlayersPage() {
  const players = await getPlayers();

  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ name: "Players", href: "/players" }]} />
      <h1 className="mt-6 font-display text-5xl font-extrabold uppercase italic sm:text-6xl">Shop by player</h1>
      <p className="mt-3 max-w-2xl text-ink/70">Every athlete currently in stock, grouped by sport.</p>

      <div className="mt-10 space-y-12">
        {sportList.map((s) => {
          const list = players.filter((p) => p.sport === s.slug);
          if (!list.length) return null;
          return (
            <section key={s.slug}>
              <h2 className="font-display text-3xl font-extrabold uppercase italic">
                <Link href={`/sports/${s.slug}`} className="hover:text-pine-700">
                  {s.name}
                </Link>
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {list.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/players/${p.slug}`}
                      className="flex items-center justify-between rounded-xl border border-ink/10 bg-white px-4 py-3 transition hover:border-pine-500 hover:shadow-md"
                    >
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="block text-xs text-ink/50">{p.team}</span>
                      </span>
                      <span className="rounded-full bg-pine-50 px-2 py-0.5 text-xs font-bold text-pine-700">{p.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
