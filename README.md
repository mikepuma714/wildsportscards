# Wild Sports Cards

Storefront for Wild Sports Cards — MLB and NFL trading cards, organized League → Team → Cards, with rookies, autos, numbered parallels and graded slabs.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4 and Stripe Checkout.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no environment variables set, the site runs on sample cards and a demo checkout, so the full browse → cart → checkout → confirmation flow works out of the box.

Copy `.env.example` to `.env.local` to configure the real integrations below.

## Inventory = your Stripe products

When `STRIPE_SECRET_KEY` is set, **Stripe is the catalog**. Every active product with a default price shows up on the site, and new products appear automatically (within seconds when the webhook is set up, otherwise within 5 minutes). If Stripe is configured but unreachable, the site never falls back to sample cards.

Cards are one-of-one: the Stripe product ID is the SKU. When a card is bought, the webhook archives the product (`active: false`) and tags it `sold: yes`, so it can't be sold twice and its page stays up as "Sold". Archiving a product yourself removes it from the site; archived products tagged `sold: yes` show as Sold.

Site layout: `/mlb` and `/nfl` → `/nfl/buffalo-bills` (every team has a page, empty teams show "coming soon") → `/cards/[slug]`. "Hot hits" and top-card sections are price-driven; set `featured: yes` metadata to pin a card.

### Product metadata

Set these on each Stripe product (Dashboard → product → Metadata). Required: `league_slug`, `team_slug`, and a default price.

| Metadata key | Notes |
| --- | --- |
| `league_slug` | `mlb` or `nfl`. Required. |
| `team_slug` | e.g. `buffalo-bills`, `new-york-yankees` (see `lib/teams.ts`). Required. |
| `player`, `year`, `brand`, `set`, `card_number` | Used for the listing title and filters. |
| `parallel` | Variant name, e.g. `Silver Prizm`. A leading "Base" is dropped. |
| `serial` | e.g. `7/299` or `?/299`; renders as numbered. |
| `rookie`, `autograph`, `memorabilia`, `featured` | `yes`/`true`. |
| `graded`, `grader`, `grade`, `cert_number` | For graded slabs. |
| `condition_estimate` | For raw cards, e.g. `NM` → "Near Mint". |
| `needs_review` | Ignored; cards flagged for review are still shown. |

The product image is the first entry in Stripe `images`. If none is set, the site uses `/public/cards/{product-id}_front.jpg` when that file exists, then generated placeholder art.

## Alternative: Google Sheet CSV

If Stripe isn't configured but `INVENTORY_CSV_URL` is, inventory is read from a published Google Sheet (File → Share → Publish to web → CSV). Use the columns in [`docs/inventory-template.csv`](docs/inventory-template.csv): `sku`, `player`, `league` (`mlb`/`nfl`), `team_slug`, `year`, `brand`, `set`, `card_number`, `variant`, `print_run`, `serial_number`, `rookie`, `autograph`, `memorabilia`, `grader`, `grade`, `cert_number`, `raw_condition`, `price`, `compare_at_price`, `quantity`, `images`, `description`, `featured`, `listed_at`, `tags`. Rows missing `sku`, `player`, `league`, `team_slug` or `price` are skipped.

## Stripe setup

1. Create a restricted key with **Products: write** (to mark sold cards) and **Checkout Sessions: write**, and set `STRIPE_SECRET_KEY`.
2. Add a webhook endpoint at `https://YOUR_DOMAIN/api/stripe/webhook` listening for:
   `product.created`, `product.updated`, `product.deleted`, `price.created`, `price.updated`, `price.deleted`, `checkout.session.completed`, `checkout.session.async_payment_succeeded`.
   Then set `STRIPE_WEBHOOK_SECRET`. Locally: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

Checkout charges each card's real Stripe price (the server re-reads the product live, so a card that just sold can't be bought) and caps quantity at 1. Shipping (free over $100, otherwise $5.99 standard or $14.99 priority) and US/CA addresses are set in `lib/site.ts`. Promotion codes are enabled. Stripe Tax is **not** enabled — turn it on in the Dashboard and add `automatic_tax` in `app/api/checkout/route.ts` if you need it. Order confirmation emails are not built beyond Stripe's own receipts.

`STRIPE_API_HOST` / `STRIPE_API_PORT` are dev-only overrides for pointing the SDK at a local Stripe mock.

## Blog & long-form content

Add Markdown files to `content/blog/`. Front matter:

```yaml
---
title: "Your post title"
description: "One-sentence summary used for search and social."
date: 2026-11-28
author: Wild Sports Cards
category: Guides
tags: [rookie cards, psa]
league: nfl                 # optional: mlb or nfl; shows on that league page
player: josh-allen          # optional
faq:                        # optional: rendered on the page and as FAQPage structured data
  - q: "Question?"
    a: "Answer."
---
```

Use `##` and `###` headings; they become the table of contents.

## Search & AI discovery

- **Structured data (JSON-LD):** OnlineStore, WebSite search, Product/Offer with shipping and return policy, BreadcrumbList, ItemList, BlogPosting, FAQPage, Person.
- **`/sitemap.xml`** with league, team, player and product pages, **`/robots.txt`** that explicitly allows AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others).
- **`/llms.txt`** and **`/llms-full.txt`**: a plain-Markdown summary and full catalog + guides for LLMs.
- **`/api/products`**: public JSON catalog (`?q=`, `?league=`).
- **`/feeds/google-merchant.xml`**: Google Merchant Center product feed (free Shopping listings).
- **`/blog/rss.xml`**: RSS feed.
- League, team, player and product pages each have unique titles, descriptions and canonical URLs. Empty team pages are `noindex` until they have cards.

On Vercel these default to the project's production domain. Once you connect a custom domain, set `NEXT_PUBLIC_SITE_URL` to it and redeploy. After launch, submit the sitemap in Google Search Console and Bing Webmaster Tools, and the merchant feed in Google Merchant Center.

## Where things live

- `lib/site.ts`: store name, contact email, social links, shipping and returns settings.
- `lib/inventory/`: inventory loading (`stripe.ts`, CSV, sample data).
- `lib/teams.ts`, `lib/leagues.ts`: team list (slug, division, colors) and league copy.
- `lib/faqs.ts`: store FAQs.
- `app/`: pages, API routes and feeds.
