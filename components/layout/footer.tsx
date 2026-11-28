import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { leagueList } from "@/lib/leagues";
import { NewsletterForm } from "@/components/newsletter-form";

const YEAR = new Date().getFullYear();

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All Cards" },
      { href: "/shop?sort=newest", label: "New Arrivals" },
      { href: "/shop?graded=graded", label: "Graded Slabs" },
      { href: "/shop?rookie=1", label: "Rookie Cards" },
      { href: "/shop?autograph=1", label: "Autographs" },
      { href: "/players", label: "Shop by Player" },
    ],
  },
  {
    title: "Leagues",
    links: [
      ...leagueList.map((l) => ({ href: `/${l.slug}`, label: `${l.name} Cards by Team` })),
      { href: "/shop?league=nfl", label: "All NFL Cards" },
      { href: "/shop?league=mlb", label: "All MLB Cards" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/shipping-returns", label: "Shipping & Returns" },
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
      { href: "/blog", label: "Journal & Guides" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-topo mt-24 text-white">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.jpg" alt={`${site.name} logo`} width={72} height={72} className="rounded-full" />
            <span className="font-display text-3xl font-extrabold uppercase italic leading-none">
              Wild <span className="text-gold-400">Sports Cards</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">{site.description}</p>
          <div className="mt-8 max-w-sm">
            <p className="font-display text-xl font-bold uppercase italic text-gold-300">Get first dibs on new drops</p>
            <p className="mt-1 text-sm text-white/60">Weekly inventory drops, straight to your inbox.</p>
            <NewsletterForm tone="dark" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-display text-lg font-bold uppercase italic tracking-wide text-gold-300">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-white/70 transition hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-6 text-xs text-white/50 sm:flex-row">
          <p>
            © {YEAR} {site.legalName}. All rights reserved.
          </p>
          <div className="flex gap-5">
            {Object.entries(site.social).map(([name, href]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-white">
                {name}
              </a>
            ))}
          </div>
          <p>Secure payments by Stripe</p>
        </div>
      </div>
    </footer>
  );
}
