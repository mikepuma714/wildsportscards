import type { Faq, Post } from "./blog";
import { cardImages } from "./images";
import { gradeLabel } from "./inventory/normalize";
import { absoluteUrl, site } from "./site";
import { leagueInfo, leagueList } from "./leagues";
import type { Card } from "./types";

type Json = Record<string, unknown>;

const ORG_ID = absoluteUrl("/#organization");
const WEBSITE_ID = absoluteUrl("/#website");

const returnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: site.shipping.countries,
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: site.returns.days,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnShippingFees",
};

function shippingDetails(price: number) {
  return {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: price > site.shipping.envelopeMaxCardValue ? site.shipping.premiumRate : site.shipping.envelopeRate,
      currency: site.shipping.currency,
    },
    shippingDestination: site.shipping.countries.map((c) => ({ "@type": "DefinedRegion", addressCountry: c })),
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" },
    },
  };
}

export function organizationJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": ORG_ID,
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    logo: absoluteUrl(site.logo),
    image: absoluteUrl(site.logo),
    description: site.description,
    slogan: site.tagline,
    email: site.email,
    foundingDate: String(site.foundingYear),
    sameAs: Object.values(site.social),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: site.email,
      availableLanguage: ["English"],
    },
    hasMerchantReturnPolicy: returnPolicy,
    knowsAbout: [
      "sports cards",
      "trading cards",
      "graded cards",
      "PSA graded cards",
      "rookie cards",
      "autographed cards",
      ...leagueList.flatMap((l) => [`${l.name} cards`, `${l.sport} cards`]),
    ],
  };
}

export function websiteJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.name,
    url: site.url,
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: absoluteUrl("/shop?q={search_term_string}") },
      "query-input": "required name=search_term_string",
    },
  };
}

export function productJsonLd(card: Card): Json {
  const props: [string, string | number | undefined][] = [
    ["League", leagueInfo[card.league].name],
    ["Sport", leagueInfo[card.league].sport],
    ["Player", card.player],
    ["Team", card.team],
    ["Year", card.year],
    ["Manufacturer", card.brand],
    ["Set", card.set],
    ["Card Number", card.cardNumber],
    ["Parallel / Variant", card.variant],
    ["Print Run", card.printRun ? `/${card.printRun}` : undefined],
    ["Serial Number", card.serialNumber && card.printRun ? `${card.serialNumber}/${card.printRun}` : undefined],
    ["Rookie Card", card.rookie ? "Yes" : "No"],
    ["Autograph", card.autograph ? "Yes" : "No"],
    ["Memorabilia", card.memorabilia ? "Yes" : "No"],
    ["Grading Company", card.grader ?? "Ungraded"],
    ["Grade", card.grade ? `${card.grade}${gradeLabel(card.grader, card.grade) ? ` ${gradeLabel(card.grader, card.grade)}` : ""}` : undefined],
    ["Certification Number", card.certNumber],
    ["Condition", card.grader ? undefined : card.rawCondition ?? "Near Mint or better"],
  ];

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absoluteUrl(`/cards/${card.slug}#product`),
    name: card.title,
    description: card.description,
    sku: card.sku,
    mpn: card.certNumber,
    url: absoluteUrl(`/cards/${card.slug}`),
    image: cardImages(card).map((src) => absoluteUrl(src)),
    brand: { "@type": "Brand", name: card.brand },
    category: `Collectibles > Trading Cards > Sports Cards > ${leagueInfo[card.league].name} Cards`,
    releaseDate: String(card.year),
    keywords: card.tags.join(", "),
    additionalProperty: props
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/cards/${card.slug}`),
      price: card.price.toFixed(2),
      priceCurrency: site.shipping.currency,
      availability: card.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      itemCondition: "https://schema.org/NewCondition",
      inventoryLevel: { "@type": "QuantitativeValue", value: card.quantity },
      seller: { "@id": ORG_ID },
      shippingDetails: shippingDetails(card.price),
      hasMerchantReturnPolicy: returnPolicy,
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function itemListJsonLd(name: string, url: string, cards: Card[], about?: Json): Json {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: absoluteUrl(url),
    isPartOf: { "@id": WEBSITE_ID },
    ...(about ? { about } : {}),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: cards.length,
      itemListElement: cards.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/cards/${c.slug}`),
        name: c.title,
      })),
    },
  };
}

export function articleJsonLd(post: Post): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: absoluteUrl(`/blog/${post.slug}`),
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Organization", name: post.author, url: site.url },
    publisher: { "@id": ORG_ID },
    image: absoluteUrl(site.logo),
    articleSection: post.category,
    keywords: post.tags.join(", "),
    wordCount: post.markdown.split(/\s+/).length,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function faqJsonLd(faqs: Faq[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
