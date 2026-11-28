import { getAllPosts } from "./blog";
import { storeFaqs } from "./faqs";
import { formatPrice } from "./format";
import { getAllCards, getPlayers } from "./inventory";
import { absoluteUrl, site } from "./site";
import { leagueList } from "./leagues";
import { teamsForLeague } from "./teams";
import type { Card } from "./types";

function cardLine(c: Card) {
  const condition = c.grader ? `${c.grader} ${c.grade}` : `Raw, ${c.rawCondition ?? "Near Mint or better"}`;
  const status = c.quantity > 0 ? `${formatPrice(c.price)}, in stock` : "sold out";
  return `- [${c.title}](${absoluteUrl(`/cards/${c.slug}`)}): ${status}. ${condition}. ${c.team}.`;
}

function policies() {
  return `## Store policies

- Bundles: cards listed at $3.00 or less are 3 for $5; cards from $3.01 to $5.00 are 3 for $10 (add any three; discounts apply automatically in the cart and never mix groups).
- Shipping: ships within ${site.shipping.handlingDays} within the ${site.shipping.countries.join(" and ")}. Local pickup is free. Untracked envelope ${formatPrice(site.shipping.envelopeRate)}, free over ${formatPrice(site.shipping.envelopeFreeOver)} (not offered when an order has a card over ${formatPrice(site.shipping.envelopeMaxCardValue)}). Tracked premium bubble mailer ${formatPrice(site.shipping.premiumRate)}, free over ${formatPrice(site.shipping.premiumFreeOver)}.
- Returns: accepted within ${site.returns.days} days of delivery in original condition.
- Payments: secure checkout by Stripe (credit/debit cards, Apple Pay, Google Pay, Link).
- Authenticity: every graded card lists grader and certification number; every listing is photographed.
- Contact: ${site.email}`;
}

export async function buildLlmsTxt() {
  const [cards, posts, players] = await Promise.all([getAllCards(), getAllPosts(), getPlayers()]);
  const inStock = cards.filter((c) => c.quantity > 0);

  return `# ${site.name}

> ${site.description}

${site.name} is an online sports card store. It sells MLB and NFL cards only, organized by league and team, and currently has ${inStock.length} cards in stock. Prices are in USD. Inventory updates frequently; the live catalog is available as JSON at ${absoluteUrl("/api/products")} (supports ?q=, ?league=mlb|nfl and ?team= filters).

## Shop

- [All cards](${absoluteUrl("/shop")}): full catalog with filters for league, team, grade, rookie cards, autographs, numbered parallels, and price
${leagueList.map((l) => `- [${l.name} cards](${absoluteUrl(`/${l.slug}`)}): ${l.intro}`).join("\n")}
${leagueList
  .flatMap((l) => teamsForLeague(l.slug))
  .filter((t) => inStock.some((c) => c.league === t.league && c.teamSlug === t.slug))
  .map((t) => `- [${t.name} cards](${absoluteUrl(`/${t.league}/${t.slug}`)}): ${inStock.filter((c) => c.league === t.league && c.teamSlug === t.slug).length} in stock`)
  .join("\n")}
- [Shop by player](${absoluteUrl("/players")}): ${players.map((p) => p.name).join(", ")}

## Featured inventory

${inStock
  .filter((c) => c.featured)
  .slice(0, 15)
  .map(cardLine)
  .join("\n")}

## Guides

${posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.description}`).join("\n")}

${policies()}

## Machine-readable resources

- [Full catalog and guides as plain text](${absoluteUrl("/llms-full.txt")})
- [Product catalog JSON](${absoluteUrl("/api/products")})
- [Google Merchant product feed](${absoluteUrl("/feeds/google-merchant.xml")})
- [Sitemap](${absoluteUrl("/sitemap.xml")})
- [Journal RSS](${absoluteUrl("/blog/rss.xml")})

## Optional

- [About](${absoluteUrl("/about")})
- [FAQ](${absoluteUrl("/faq")})
- [Shipping & returns](${absoluteUrl("/shipping-returns")})
- [Contact](${absoluteUrl("/contact")})
`;
}

export async function buildLlmsFullTxt() {
  const [cards, posts] = await Promise.all([getAllCards(), getAllPosts()]);

  const catalog = leagueList
    .map((s) => {
      const list = cards.filter((c) => c.league === s.slug);
      if (!list.length) return "";
      return `### ${s.name} cards\n\n${list
        .map(
          (c) =>
            `#### ${c.title}\n\n- URL: ${absoluteUrl(`/cards/${c.slug}`)}\n- SKU: ${c.sku}\n- Price: ${formatPrice(c.price)}${
              c.compareAtPrice ? ` (was ${formatPrice(c.compareAtPrice)})` : ""
            }\n- Availability: ${c.quantity > 0 ? `In stock (${c.quantity})` : "Sold out"}\n- Player: ${c.player} (${c.team})\n- Year / set: ${c.year} ${c.brand} ${c.set} #${c.cardNumber}${
              c.variant ? ` ${c.variant}` : ""
            }\n- Rookie: ${c.rookie ? "Yes" : "No"} · Autograph: ${c.autograph ? "Yes" : "No"} · Numbered: ${
              c.printRun ? `/${c.printRun}` : "No"
            }\n- Condition: ${c.grader ? `${c.grader} ${c.grade}, cert ${c.certNumber}` : `Raw, ${c.rawCondition ?? "Near Mint or better"}`}\n\n${c.description}`,
        )
        .join("\n\n")}`;
    })
    .filter(Boolean)
    .join("\n\n");

  return `# ${site.name}: full catalog and guides

> ${site.description}

${policies()}

## Frequently asked questions

${storeFaqs.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")}

## Catalog

${catalog}

## Guides

${posts.map((p) => `### ${p.title}\n\nURL: ${absoluteUrl(`/blog/${p.slug}`)}\n\n${p.markdown.trim()}`).join("\n\n---\n\n")}
`;
}
