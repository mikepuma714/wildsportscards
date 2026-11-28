"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { site } from "@/lib/site";
import { divisionsForLeague } from "@/lib/teams";
import type { League } from "@/lib/types";

const nav = [
  { href: "/shop", label: "Shop All" },
  { href: "/nfl", label: "NFL", league: "nfl" as League },
  { href: "/mlb", label: "MLB", league: "mlb" as League },
  { href: "/players", label: "Players" },
  { href: "/blog", label: "Journal" },
];

export function Header() {
  const { count, open, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openLeague, setOpenLeague] = useState<League | null>(null);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close menus on navigation
    setMenuOpen(false);
    setOpenLeague(null);
  }, [pathname]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
  }

  return (
    <>
      <div className="bg-pine-950 text-center text-xs font-medium tracking-wide text-gold-200">
        <p className="container-page py-2">
          3 for $5 and 3 for $10 card bundles · Free envelope over ${site.shipping.envelopeFreeOver}
          <span className="hidden sm:inline"> · MLB &amp; NFL cards, every team, ships in 1–2 business days</span>
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/90 backdrop-blur-md">
        <div className="container-page flex h-16 items-center gap-4 lg:h-20">
          <button
            className="-ml-2 rounded-full p-2 lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${site.name} home`}>
            <Image
              src="/logo.jpg"
              alt={`${site.name} logo`}
              width={64}
              height={64}
              priority
              className="size-12 rounded-full object-contain lg:size-16"
            />
            <span className="hidden font-display text-2xl font-extrabold uppercase italic leading-none tracking-tight sm:block lg:hidden xl:block">
              Wild <span className="text-pine-600">Sports Cards</span>
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-1 self-stretch lg:flex" aria-label="Primary">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const league = item.league;
              return (
                <div
                  key={item.href}
                  className="flex items-center self-stretch"
                  onMouseEnter={() => league && setOpenLeague(league)}
                  onMouseLeave={() => league && setOpenLeague(null)}
                  onFocus={() => league && setOpenLeague(league)}
                  onBlur={(e) => {
                    if (league && !e.currentTarget.contains(e.relatedTarget)) setOpenLeague(null);
                  }}
                >
                  <Link
                    href={item.href}
                    aria-haspopup={league ? "true" : undefined}
                    aria-expanded={league ? openLeague === league : undefined}
                    className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition ${
                      active || (league && openLeague === league)
                        ? "bg-pine-50 text-pine-700"
                        : "text-ink/70 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {league && openLeague === league && <TeamMenu league={league} />}
                </div>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <form onSubmit={onSearch} role="search" className="relative hidden md:block lg:hidden 2xl:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search players, sets, teams…"
                aria-label="Search cards"
                className="w-56 rounded-full border border-ink/10 bg-bone py-2 pl-9 pr-4 text-sm outline-none transition focus:w-72 focus:border-pine-500 focus:bg-white xl:w-64"
              />
            </form>
            <Link href="/shop" className="rounded-full p-2 md:hidden lg:block 2xl:hidden" aria-label="Search cards">
              <Search className="size-5" />
            </Link>
            <button
              onClick={open}
              className="relative flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-pine-800"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag className="size-4" />
              <span className="hidden sm:inline">Cart</span>
              {hydrated && count > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-gold-400 px-1 text-xs font-bold text-ink">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-ink/10 bg-white lg:hidden">
            <form onSubmit={onSearch} role="search" className="container-page pt-4">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search players, sets, teams…"
                aria-label="Search cards"
                className="w-full rounded-full border border-ink/10 bg-bone px-4 py-3 text-sm outline-none focus:border-pine-500"
              />
            </form>
            <nav className="container-page grid max-h-[70vh] gap-1 overflow-y-auto py-4" aria-label="Mobile">
              {nav.map((item) =>
                item.league ? (
                  <details key={item.href} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-3 py-3 font-display text-xl font-bold uppercase italic hover:bg-pine-50 [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <ChevronDown className="size-5 transition group-open:rotate-180" />
                    </summary>
                    <div className="space-y-4 px-3 pb-3 pt-1">
                      <Link href={item.href} className="block text-sm font-semibold text-pine-700">
                        All {item.label} cards →
                      </Link>
                      {divisionsForLeague(item.league).map((d) => (
                        <div key={d.name}>
                          <p className="text-xs font-bold uppercase tracking-wider text-ink/45">{d.name}</p>
                          <ul className="mt-1 grid grid-cols-2 gap-x-3">
                            {d.teams.map((t) => (
                              <li key={t.slug}>
                                <Link href={`/${t.league}/${t.slug}`} className="block py-1.5 text-sm text-ink/80">
                                  {t.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </details>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-xl px-3 py-3 font-display text-xl font-bold uppercase italic hover:bg-pine-50"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

function TeamMenu({ league }: { league: League }) {
  const divisions = divisionsForLeague(league);
  return (
    <div className="absolute inset-x-0 top-full border-b border-ink/10 bg-white shadow-xl">
      <div className="container-page grid gap-x-8 gap-y-6 py-6 lg:grid-cols-4">
        {divisions.map((d) => (
          <div key={d.name}>
            <p className="text-xs font-bold uppercase tracking-wider text-ink/45">{d.name}</p>
            <ul className="mt-2 space-y-0.5">
              {d.teams.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/${t.league}/${t.slug}`}
                    className="flex items-center gap-2 rounded-md py-1 text-sm font-medium text-ink/80 transition hover:text-pine-700"
                  >
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: t.colors[0] }} />
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="flex items-end">
          <Link href={`/${league}`} className="text-sm font-semibold text-pine-700 hover:underline">
            All {league.toUpperCase()} cards →
          </Link>
        </div>
      </div>
    </div>
  );
}
