import { filterCards, getAllCards, INVENTORY_REVALIDATE_SECONDS } from "@/lib/inventory";
import { cardImages } from "@/lib/images";
import { absoluteUrl, site } from "@/lib/site";
import { LEAGUES, type League } from "@/lib/types";

/** Public, machine-readable catalog for shopping agents, LLMs, and integrations. */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const league = params.get("league");
  const cards = filterCards(await getAllCards(), {
    q: params.get("q") ?? undefined,
    league: LEAGUES.includes(league as League) ? (league as League) : undefined,
    team: params.get("team") ?? undefined,
  });

  return Response.json(
    {
      store: site.name,
      url: site.url,
      currency: site.shipping.currency,
      count: cards.length,
      updatedEvery: `${INVENTORY_REVALIDATE_SECONDS} seconds`,
      products: cards.map((c) => ({
        sku: c.sku,
        title: c.title,
        url: absoluteUrl(`/cards/${c.slug}`),
        slug: c.slug,
        price: c.price,
        compareAtPrice: c.compareAtPrice ?? null,
        availability: c.quantity > 0 ? "in_stock" : "sold_out",
        quantity: c.quantity,
        league: c.league,
        team: c.team,
        teamSlug: c.teamSlug,
        player: c.player,
        year: c.year,
        brand: c.brand,
        set: c.set,
        cardNumber: c.cardNumber,
        variant: c.variant ?? null,
        printRun: c.printRun ?? null,
        serialNumber: c.serialNumber ?? null,
        rookie: c.rookie,
        autograph: c.autograph,
        memorabilia: c.memorabilia,
        grader: c.grader ?? null,
        grade: c.grade ?? null,
        certNumber: c.certNumber ?? null,
        condition: c.grader ? `${c.grader} ${c.grade}` : (c.rawCondition ?? "Near Mint or better"),
        images: cardImages(c).map((i) => absoluteUrl(i)),
        description: c.description,
        listedAt: c.listedAt,
      })),
    },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
