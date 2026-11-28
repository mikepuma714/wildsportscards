import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { CatalogSkeleton, CatalogView } from "@/components/shop/catalog-view";
import { getAvailableCards } from "@/lib/inventory";
import { parseFilters } from "@/lib/inventory/filters";
import { itemListJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Shop All Sports Cards — Graded Slabs, Rookies & Autos",
  description:
    "Browse every sports card in stock at Wild Sports Cards. Filter by sport, PSA/BGS/SGC grade, rookie cards, autographs, numbered parallels, and price.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ name: "Shop", href: "/shop" }]} />
      <header className="mt-6 mb-8 max-w-3xl">
        <h1 className="font-display text-5xl font-extrabold uppercase italic sm:text-6xl">Shop all cards</h1>
        <p className="mt-3 text-ink/70">
          Every card is photographed front and back and ships within 1–2 business days. Filter by sport, grade, rookie
          status, and more to find your next pickup.
        </p>
      </header>
      <Suspense fallback={<CatalogSkeleton />}>
        <ShopResults searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function ShopResults({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const [cards, params] = await Promise.all([getAvailableCards(), searchParams]);
  const filters = parseFilters(params);
  return (
    <>
      <JsonLd data={itemListJsonLd("All sports cards", "/shop", cards)} />
      <CatalogView base="/shop" cards={cards} filters={filters} />
    </>
  );
}
