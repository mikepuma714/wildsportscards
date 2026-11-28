import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { decodeItems, resolveCheckoutLines } from "@/lib/checkout";
import { cardImage } from "@/lib/images";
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
  const { items } = await searchParams;
  const { lines, problems } = await resolveCheckoutLines(decodeItems(typeof items === "string" ? items : undefined));

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase italic">Nothing to check out</h1>
        <p className="mt-3 text-ink/60">{problems.join(" ") || "Your cart is empty."}</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-pine-700 px-6 py-3 font-semibold text-white">
          Keep shopping
        </Link>
      </div>
    );
  }

  return (
    <DemoCheckoutForm
      lines={lines.map(({ card, qty }) => ({
        slug: card.slug,
        title: card.title,
        price: card.price,
        image: cardImage(card),
        qty,
      }))}
    />
  );
}
