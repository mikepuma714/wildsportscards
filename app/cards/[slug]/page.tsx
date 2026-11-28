import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, ExternalLink, Lock, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { BuyNowButton } from "@/components/product/buy-now-button";
import { bundleLabelFor, CardBadges } from "@/components/product/card-badges";
import { ProductGrid } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { PageSkeleton } from "@/components/skeletons";
import { formatPrice, slugify } from "@/lib/format";
import { cardImage, cardImages } from "@/lib/images";
import { getAllCards, getCardBySlug, getRelatedCards, gradeLabel } from "@/lib/inventory";
import { productJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { leagueInfo } from "@/lib/leagues";
import { getTeam } from "@/lib/teams";
import type { Card } from "@/lib/types";

export async function generateStaticParams() {
  return (await getAllCards()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/cards/[slug]">): Promise<Metadata> {
  const card = await getCardBySlug((await props.params).slug);
  if (!card) return {};
  const description = `${formatPrice(card.price)} · ${card.description}`.slice(0, 300);
  return {
    title: card.title,
    description,
    alternates: { canonical: `/cards/${card.slug}` },
    openGraph: {
      type: "website",
      title: card.title,
      description,
      images: [{ url: cardImage(card), width: 600, height: 840, alt: card.title }],
    },
    twitter: { card: "summary_large_image", title: card.title, description, images: [cardImage(card)] },
    other: {
      "product:price:amount": card.price.toFixed(2),
      "product:price:currency": site.shipping.currency,
      "product:availability": card.quantity > 0 ? "in stock" : "out of stock",
      "product:condition": "new",
      "product:retailer_item_id": card.sku,
    },
  };
}

const CERT_LOOKUP: Record<string, (cert: string) => string> = {
  PSA: (c) => `https://www.psacard.com/cert/${c}`,
  BGS: () => "https://www.beckett.com/grading/card-lookup",
  SGC: () => "https://gosgc.com/cert-code-lookup",
  CGC: (c) => `https://www.cgccards.com/certlookup/${c}/`,
};

export default function CardPage(props: PageProps<"/cards/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="product" />}>
      <CardContent params={props.params} />
    </Suspense>
  );
}

async function CardContent({ params }: Pick<PageProps<"/cards/[slug]">, "params">) {
  const { slug } = await params;
  const card = await getCardBySlug(slug);
  if (!card) notFound();
  const related = await getRelatedCards(card, 4);
  const info = leagueInfo[card.league];
  const team = getTeam(card.league, card.teamSlug);
  const soldOut = card.quantity <= 0;
  const cartItem = {
    slug: card.slug,
    sku: card.sku,
    title: card.title,
    price: card.price,
    image: cardImage(card),
  };
  const bundle = bundleLabelFor(card);

  return (
    <>
      <JsonLd data={productJsonLd(card)} />
      <div className="container-page pt-8 pb-16 lg:pb-8">
        <Breadcrumbs
          items={[
            { name: info.headline, href: `/${card.league}` },
            ...(team ? [{ name: team.name, href: `/${card.league}/${team.slug}` }] : []),
            { name: card.player, href: `/players/${slugify(card.player)}` },
            { name: card.title, href: `/cards/${card.slug}` },
          ]}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery images={cardImages(card)} alt={card.title} />
            <p className="mt-3 text-center text-xs text-ink/50">
              {card.images.length
                ? "Actual photos of the exact card you'll receive."
                : "Photos coming soon."}
            </p>
          </div>

          <div>
            <CardBadges card={card} size="md" />
            <h1 className="mt-4 font-display text-4xl font-extrabold uppercase italic leading-[0.95] sm:text-5xl">
              {card.title}
            </h1>
            <p className="mt-3 text-sm text-ink/60">
              <Link href={`/players/${slugify(card.player)}`} className="font-semibold text-pine-700 hover:underline">
                {card.player}
              </Link>{" "}
              ·{" "}
              {team ? (
                <Link href={`/${card.league}/${team.slug}`} className="hover:text-pine-700 hover:underline">
                  {card.team}
                </Link>
              ) : (
                card.team
              )}{" "}
              · SKU {card.sku}
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-4xl font-bold">{formatPrice(card.price)}</span>
              {card.compareAtPrice && (
                <>
                  <span className="text-xl text-ink/40 line-through">{formatPrice(card.compareAtPrice)}</span>
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
                    Save {formatPrice(card.compareAtPrice - card.price)}
                  </span>
                </>
              )}
            </div>
            <p className={`mt-2 text-sm font-medium ${soldOut ? "text-red-600" : "text-pine-700"}`}>
              {soldOut
                ? "This card has sold. Check out similar cards below."
                : card.quantity === 1
                  ? "Only 1 available. This is the exact card pictured."
                  : `${card.quantity} in stock`}
            </p>

            <div className="mt-6 space-y-3">
              <AddToCartButton item={cartItem} soldOut={soldOut} />
              <BuyNowButton sku={card.sku} disabled={soldOut} />
            </div>

            {bundle && (
              <p className="mt-4 rounded-xl bg-pine-50 px-4 py-3 text-sm text-pine-900 ring-1 ring-pine-200">
                <strong>{bundle} bundle.</strong> Add any three {bundle.endsWith("$5") ? "$3-and-under" : "$3.01 to $5"} cards to your
                cart and the price drops automatically.{" "}
                <Link href="/cart" className="font-semibold underline-offset-4 hover:underline">
                  View cart
                </Link>
              </p>
            )}

            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <Perk icon={Truck} text={`Ships in ${site.shipping.handlingDays}`} />
              <Perk
                icon={ShieldCheck}
                text={`Free envelope over ${site.shipping.envelopeFreeOver}`}
              />
              <Perk icon={RotateCcw} text={`${site.returns.days}-day returns`} />
              <Perk icon={Lock} text="Secure Stripe checkout" />
            </ul>

            {card.grader && card.certNumber && (
              <a
                href={CERT_LOOKUP[card.grader](card.certNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-between rounded-2xl border border-pine-200 bg-pine-50 p-4 text-sm transition hover:border-pine-400"
              >
                <span className="flex items-center gap-3">
                  <BadgeCheck className="size-5 text-pine-700" />
                  <span>
                    <strong className="block">
                      Verify {card.grader} cert #{card.certNumber}
                    </strong>
                    <span className="text-ink/60">Check this slab on the {card.grader} website</span>
                  </span>
                </span>
                <ExternalLink className="size-4 text-ink/40" />
              </a>
            )}

            <section className="mt-10">
              <h2 className="font-display text-2xl font-bold uppercase italic">About this card</h2>
              <p className="mt-3 leading-relaxed text-ink/75">{card.description}</p>
            </section>

            <section className="mt-8">
              <h2 className="font-display text-2xl font-bold uppercase italic">Card details</h2>
              <dl className="mt-3 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white text-sm">
                {detailRows(card).map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[140px_1fr] gap-4 px-4 py-3">
                    <dt className="text-ink/50">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="mt-8 rounded-2xl bg-pine-900 p-6 text-sm text-white/80">
              <h2 className="font-display text-xl font-bold uppercase italic text-gold-300">How we ship</h2>
              <p className="mt-2 leading-relaxed">
                {card.grader
                  ? "Slabs are wrapped in bubble wrap and shipped in a rigid box."
                  : "Raw cards ship in a penny sleeve, top loader, and team bag, sandwiched between cardboard in a bubble mailer."}{" "}
                Choose local pickup (free), an untracked envelope (${site.shipping.envelopeRate} or free over ${site.shipping.envelopeFreeOver}), or a tracked premium bubble mailer (${site.shipping.premiumRate} or free over ${site.shipping.premiumFreeOver}).{" "}
                <Link href="/shipping-returns" className="font-semibold text-gold-300 underline-offset-4 hover:underline">
                  Shipping &amp; returns
                </Link>
              </p>
            </section>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-display text-4xl font-extrabold uppercase italic">You might also like</h2>
            <div className="mt-8">
              <ProductGrid cards={related} />
            </div>
          </section>
        )}
      </div>

      {!soldOut && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 p-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-ink/60">{card.player}</p>
              <p className="text-lg font-bold">{formatPrice(card.price)}</p>
            </div>
            <div className="w-48">
              <AddToCartButton item={cartItem} soldOut={soldOut} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Perk({ icon: Icon, text }: { icon: typeof Truck; text: string }) {
  return (
    <li className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 ring-1 ring-ink/5">
      <Icon className="size-4 shrink-0 text-pine-600" />
      <span className="text-ink/80">{text}</span>
    </li>
  );
}

function detailRows(card: Card): [string, string][] {
  const rows: [string, string | undefined][] = [
    ["Player", card.player],
    ["Team", card.team],
    ["League", leagueInfo[card.league].name],
    ["Year", String(card.year)],
    ["Manufacturer", card.brand],
    ["Set", card.set],
    ["Card #", card.cardNumber],
    ["Parallel", card.variant],
    ["Serial #", card.printRun ? (card.serialNumber ? `${card.serialNumber} / ${card.printRun}` : `/ ${card.printRun}`) : undefined],
    ["Rookie card", card.rookie ? "Yes (RC)" : "No"],
    ["Autograph", card.autograph ? "Yes" : "No"],
    ["Memorabilia", card.memorabilia ? "Yes" : "No"],
    ["Grader", card.grader ?? "Ungraded (raw)"],
    ["Grade", card.grade ? `${card.grade} ${gradeLabel(card.grader, card.grade) ?? ""}`.trim() : undefined],
    ["Cert #", card.certNumber],
    ["Condition", card.grader ? undefined : (card.rawCondition ?? "Near Mint or better")],
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}
