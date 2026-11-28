# Wild Sports Cards

Storefront for Wild Sports Cards — graded slabs, rookies, autos and numbered parallels across baseball, basketball, football, hockey and soccer.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4 and Stripe Checkout.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no environment variables set, the site runs on 24 sample cards and a demo checkout, so the full browse → cart → checkout → confirmation flow works out of the box.

Copy `.env.example` to `.env.local` to configure the real integrations below.

## Inventory from Google Drive

Inventory is read from a Google Sheet published as CSV.

1. Create a Google Sheet using the columns in [`docs/inventory-template.csv`](docs/inventory-template.csv) (File → Import works).
2. File → Share → **Publish to web** → choose the sheet → **Comma-separated values (.csv)** → Publish.
3. Put the resulting URL in `INVENTORY_CSV_URL`.

The site re-reads the sheet every 5 minutes. Rows missing `sku`, `player`, `sport` or `price` are skipped.

| Column | Notes |
| --- | --- |
| `sku` | Unique, e.g. `WSC-2001`. Required. |
| `player`, `team` | `player` required. |
| `sport` | `baseball`, `basketball`, `football`, `hockey` or `soccer`. Required. |
| `year`, `brand`, `set`, `card_number`, `variant` | Used to build the listing title. |
| `print_run`, `serial_number` | e.g. `25` and `7` render as `/25` and `07/25`. |
| `rookie`, `autograph`, `memorabilia`, `featured` | `yes`/`no`. Featured cards show on the home page. |
| `grader`, `grade`, `cert_number` | `PSA`, `BGS`, `SGC` or `CGC`. Leave blank for raw cards. |
| `raw_condition` | For raw cards, e.g. `Near Mint`. |
| `price`, `compare_at_price` | `compare_at_price` shows a sale badge. `price` required. |
| `quantity` | `0` marks the card sold out. Defaults to `1`. |
| `images` | Pipe-separated (`front|back`). Google Drive share links are converted automatically; files must be shared "Anyone with the link". |
| `description` | Optional. Generated from the card details if blank. |
| `listed_at` | `YYYY-MM-DD`, drives "New arrivals". |
| `tags`, `title`, `slug` | Optional overrides. |

Until real photos are added, cards without images get generated placeholder art from `/card-art/[slug]`.

## Stripe checkout

1. Create a restricted key in a Stripe sandbox (Checkout Sessions write, Products/Prices not needed) and set `STRIPE_SECRET_KEY`.
2. Add a webhook endpoint at `https://YOUR_DOMAIN/api/stripe/webhook` listening for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, then set `STRIPE_WEBHOOK_SECRET`.
   Locally: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

Checkout re-prices every item from inventory on the server, so cart prices can't be tampered with. Shipping options (free over $100 or $5.99 standard, $14.99 priority) and US/CA shipping are set in `lib/site.ts`. Promotion codes are enabled. Stripe Tax is **not** enabled — turn it on in the Dashboard and add `automatic_tax` in `app/api/checkout/route.ts` if you need to collect sales tax.

Order fulfillment lives in `fulfillOrder` in `app/api/stripe/webhook/route.ts`. It currently logs the purchased items; that is where to mark cards sold in the sheet and send confirmation emails.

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
sport: basketball           # optional: shows on that sport page and links related cards
player: victor-wembanyama   # optional
faq:                        # optional: rendered on the page and as FAQPage structured data
  - q: "Question?"
    a: "Answer."
---
```

Use `##` and `###` headings; they become the table of contents.

## Search & AI discovery

- **Structured data (JSON-LD):** OnlineStore, WebSite search, Product/Offer with shipping and return policy, BreadcrumbList, ItemList, BlogPosting, FAQPage, Person.
- **`/sitemap.xml`** with product images, **`/robots.txt`** that explicitly allows AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others).
- **`/llms.txt`** and **`/llms-full.txt`**: a plain-Markdown summary and full catalog + guides for LLMs.
- **`/api/products`**: public JSON catalog (`?q=`, `?sport=`).
- **`/feeds/google-merchant.xml`**: Google Merchant Center product feed (free Shopping listings).
- **`/blog/rss.xml`**: RSS feed.
- Sport, player and product pages each have unique titles, descriptions and canonical URLs.

On Vercel these default to the project's production domain. Once you connect a custom domain, set `NEXT_PUBLIC_SITE_URL` to it (e.g. `https://wildsportscards.com`) and redeploy. After launch, submit the sitemap in Google Search Console and Bing Webmaster Tools, and the merchant feed in Google Merchant Center.

## Where things live

- `lib/site.ts`: store name, contact email, social links, shipping and returns settings.
- `lib/inventory/`: inventory loading, CSV parsing and sample data.
- `lib/sports.ts`: sport page copy and buying tips.
- `lib/faqs.ts`: store FAQs.
- `app/`: pages, API routes and feeds.
