import { parseSkus, quoteSkus } from "@/lib/checkout";

/** Returns exactly the quote /api/checkout would charge, computed from live Stripe data. */
export async function POST(req: Request) {
  const skus = parseSkus(await req.json().catch(() => null));
  if (!skus) return Response.json({ error: "Your cart is empty." }, { status: 400 });

  const result = await quoteSkus(skus);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });

  const { quote, shipping } = result;
  return Response.json({
    bundles: quote.bundles,
    leftovers: quote.leftovers,
    subtotalCents: quote.subtotalCents,
    listTotalCents: quote.listTotalCents,
    savingsCents: quote.savingsCents,
    shipping,
  });
}
