import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { decodeSkus, quoteSkus } from "@/lib/checkout";
import { cardImage } from "@/lib/images";
import { getAllCards } from "@/lib/inventory";
import { DemoCheckoutForm } from "./demo-checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function DemoCheckoutPage(props: PageProps<"/checkout/demo">) {
  return (
    <div className="container-page py-10">
      <Suspense fallback={<div className="h-[600px] animate-pulse rounded-3xl bg-ink/5" />}>
        <DemoCheckout searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function DemoCheckout({ searchParams }: Pick<PageProps<"/checkout/demo">, "searchParams">) {
  const { skus } = await searchParams;
  const list = decodeSkus(typeof skus === "string" ? skus : undefined);
  const result = list.length ? await quoteSkus(list) : null;

  if (!result?.ok) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase italic">Nothing to check out</h1>
        <p className="mt-3 text-ink/60">{result?.error ?? "Your cart is empty."}</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-pine-700 px-6 py-3 font-semibold text-white">
          Keep shopping
        </Link>
      </div>
    );
  }

  const inventory = new Map((await getAllCards()).map((c) => [c.sku, c]));
  const imageFor = (sku: string) => {
    const card = inventory.get(sku);
    return card ? cardImage(card) : "/logo.jpg";
  };

  return (
    <DemoCheckoutForm
      skus={list}
      lines={result.cards.map((c) => ({ sku: c.sku, title: c.name, priceCents: c.unitAmount, image: imageFor(c.sku) }))}
      bundles={result.quote.bundles}
      subtotalCents={result.quote.subtotalCents}
      shipping={result.shipping}
    />
  );
}
