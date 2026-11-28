import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Camera, Lock, Truck } from "lucide-react";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductGrid } from "@/components/product/product-card";
import { PostCard } from "@/components/blog/post-card";
import { getAllPosts } from "@/lib/blog";
import { storeFaqs } from "@/lib/faqs";
import { cardImage } from "@/lib/images";
import { getAvailableCards, getFeaturedCards, getNewArrivals } from "@/lib/inventory";
import { faqJsonLd, itemListJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { sportList } from "@/lib/sports";

const categories = [
  { href: "/shop?rookie=1", label: "Rookie Cards", note: "RCs & 1st Bowmans" },
  { href: "/shop?graded=graded&grader=PSA", label: "PSA Slabs", note: "Verified cert #s" },
  { href: "/shop?autograph=1", label: "Autographs", note: "On-card & sticker" },
  { href: "/shop?numbered=1", label: "Numbered", note: "Low-pop parallels" },
  { href: "/shop?max=50", label: "Under $50", note: "Budget-friendly hits" },
  { href: "/shop?graded=raw", label: "Raw Cards", note: "Grade them yourself" },
];

const promises = [
  { icon: Camera, title: "Real photos, every card", body: "Front and back. The card you see is the card you get." },
  { icon: Truck, title: `Ships in ${site.shipping.handlingDays}`, body: `Tracked & protected. Free over $${site.shipping.freeThreshold}.` },
  { icon: BadgeCheck, title: "Verified slabs", body: "PSA, BGS, SGC & CGC with cert numbers listed." },
  { icon: Lock, title: "Secure checkout", body: "Powered by Stripe. Apple Pay & Google Pay ready." },
];

export default async function HomePage() {
  const [featured, arrivals, all, posts] = await Promise.all([
    getFeaturedCards(8),
    getNewArrivals(8),
    getAvailableCards(),
    getAllPosts(),
  ]);
  const heroCards = featured.slice(0, 3);

  return (
    <>
      <JsonLd data={[itemListJsonLd("Featured sports cards", "/", featured), faqJsonLd(storeFaqs)]} />

      {/* Hero */}
      <section className="bg-topo relative overflow-hidden text-white">
        <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-300">
              <span className="size-1.5 animate-pulse rounded-full bg-gold-400" />
              {all.length} cards in stock · New drops weekly
            </p>
            <h1 className="mt-6 font-display text-6xl font-extrabold uppercase italic leading-[0.9] sm:text-7xl lg:text-8xl">
              Hunt down <br />
              your next <span className="text-gold-400">grail.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/75">
              Graded slabs, rookie cards, autos, and low-numbered parallels across baseball, basketball, football,
              hockey, and soccer. Photographed front and back, priced fairly, shipped fast.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="shine inline-flex items-center gap-2 rounded-full bg-gold-400 px-7 py-4 font-bold text-ink transition hover:bg-gold-300"
              >
                Shop all cards <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/shop?graded=graded"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 font-semibold transition hover:bg-white/10"
              >
                Browse graded slabs
              </Link>
            </div>
          </div>

          <div className="relative mx-auto h-[420px] w-full max-w-md sm:h-[520px]" aria-hidden>
            {heroCards.map((card, i) => (
              <Link
                key={card.slug}
                href={`/cards/${card.slug}`}
                tabIndex={-1}
                className="absolute top-1/2 left-1/2 aspect-[5/7] w-[58%] transition duration-500 hover:z-20 hover:scale-105"
                style={{
                  transform: `translate(-50%, -50%) translateX(${(i - 1) * 42}%) rotate(${(i - 1) * 9}deg) translateY(${i === 1 ? -4 : 6}%)`,
                  zIndex: i === 1 ? 10 : 1,
                }}
              >
                <Image
                  src={cardImage(card)}
                  alt={card.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 280px, 50vw"
                  className="object-contain drop-shadow-2xl"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="border-b border-ink/10 bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-pine-50 text-pine-700">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-ink/60">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by sport */}
      <section className="container-page py-16">
        <SectionHeading eyebrow="Pick your sport" title="Shop by sport" href="/shop" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {sportList.map((s) => {
            const count = all.filter((c) => c.sport === s.slug).length;
            return (
              <Link
                key={s.slug}
                href={`/sports/${s.slug}`}
                className="shine group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl p-5 text-white transition hover:-translate-y-1 hover:shadow-xl"
                style={{ backgroundImage: `linear-gradient(160deg, ${s.colors[0]}, ${s.colors[1]})` }}
              >
                <span className="absolute -right-3 -top-4 font-display text-[7rem] font-extrabold uppercase italic leading-none text-white/10">
                  {s.league.split(" ")[0]}
                </span>
                <span className="font-display text-3xl font-extrabold uppercase italic">{s.name}</span>
                <span className="mt-1 flex items-center gap-1 text-sm text-white/75">
                  {count} cards <ArrowRight className="size-3.5 transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="container-page py-8">
        <SectionHeading eyebrow="Staff picks" title="Hot hits" href="/shop" />
        <div className="mt-8">
          <ProductGrid cards={featured} />
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16">
        <div className="rounded-3xl bg-pine-900 p-8 text-white sm:p-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-400">Know what you&apos;re hunting?</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase italic sm:text-5xl">
              Jump straight to the good stuff
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-gold-400/60 hover:bg-white/10"
              >
                <p className="font-display text-xl font-bold uppercase italic group-hover:text-gold-300">{c.label}</p>
                <p className="mt-1 text-xs text-white/60">{c.note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page py-8">
        <SectionHeading eyebrow="Fresh off the scanner" title="New arrivals" href="/shop?sort=newest" />
        <div className="mt-8">
          <ProductGrid cards={arrivals} />
        </div>
      </section>

      {/* Journal */}
      <section className="container-page py-16">
        <SectionHeading eyebrow="The Wild Journal" title="Guides & market notes" href="/blog" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>

      {/* FAQ + newsletter */}
      <section className="container-page grid gap-12 py-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <SectionHeading eyebrow="Good questions" title="Buying from Wild" href="/faq" />
          <div className="mt-6">
            <FaqList faqs={storeFaqs.slice(0, 5)} />
          </div>
        </div>
        <aside className="h-fit rounded-3xl border border-ink/10 bg-white p-8">
          <Image src="/logo.jpg" alt="" width={72} height={72} className="rounded-full" />
          <h2 className="mt-4 font-display text-3xl font-extrabold uppercase italic">Never miss a drop</h2>
          <p className="mt-2 text-sm text-ink/70">
            New inventory lands every week and the best cards go fast. Get early access, restock alerts, and market
            notes, with no spam.
          </p>
          <NewsletterForm />
        </aside>
      </section>
    </>
  );
}

function SectionHeading({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-pine-600">{eyebrow}</p>
        <h2 className="mt-1 font-display text-4xl font-extrabold uppercase italic sm:text-5xl">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-ink/70 hover:text-pine-700 sm:flex"
        >
          View all <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
