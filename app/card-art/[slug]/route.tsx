import { ImageResponse } from "next/og";
import { CARD_ART_SIZE, CardArt, cardArtFonts } from "@/lib/card-art";
import { getAllCards, getCardBySlug } from "@/lib/inventory";

export async function generateStaticParams() {
  return (await getAllCards()).map((c) => ({ slug: c.slug }));
}

export async function GET(_req: Request, ctx: RouteContext<"/card-art/[slug]">) {
  const { slug } = await ctx.params;
  const card = await getCardBySlug(slug);
  if (!card) return new Response("Not found", { status: 404 });

  return new ImageResponse(<CardArt card={card} />, {
    ...CARD_ART_SIZE,
    fonts: cardArtFonts,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
  });
}
