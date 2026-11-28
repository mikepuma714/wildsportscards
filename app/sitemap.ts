import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { cardImages } from "@/lib/images";
import { getAllCards, getAvailableCards, getPlayers } from "@/lib/inventory";
import { absoluteUrl } from "@/lib/site";
import { LEAGUES } from "@/lib/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cards, available, posts, players] = await Promise.all([
    getAllCards(),
    getAvailableCards(),
    getAllPosts(),
    getPlayers(),
  ]);
  const stockedTeams = new Set(available.map((c) => `${c.league}/${c.teamSlug}`));
  const latest = cards[0]?.listedAt;

  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: latest, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/shop"), lastModified: latest, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/players"), lastModified: latest, changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/blog"), lastModified: posts[0]?.date, changeFrequency: "weekly", priority: 0.7 },
    ...["/about", "/faq", "/shipping-returns", "/contact"].map((p) => ({
      url: absoluteUrl(p),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];

  return [
    ...pages,
    ...LEAGUES.map((l) => ({
      url: absoluteUrl(`/${l}`),
      lastModified: latest,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...[...stockedTeams].map((t) => ({
      url: absoluteUrl(`/${t}`),
      lastModified: latest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...players.map((p) => ({
      url: absoluteUrl(`/players/${p.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...cards.map((c) => ({
      url: absoluteUrl(`/cards/${c.slug}`),
      lastModified: c.listedAt,
      changeFrequency: "weekly" as const,
      priority: c.quantity > 0 ? 0.8 : 0.3,
      images: cardImages(c).map((i) => absoluteUrl(i)),
    })),
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updated ?? p.date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
