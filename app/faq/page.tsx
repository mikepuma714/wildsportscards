import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { storeFaqs } from "@/lib/faqs";
import { faqJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ — Shipping, Grading, Returns & Payments",
  description: `Answers to common questions about buying sports cards from ${site.name}: shipping speed, packaging, graded card authenticity, returns, and payment methods.`,
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <div className="container-page py-10">
      <JsonLd data={faqJsonLd(storeFaqs)} />
      <Breadcrumbs items={[{ name: "FAQ", href: "/faq" }]} />
      <div className="mx-auto mt-10 max-w-3xl">
        <h1 className="font-display text-5xl font-extrabold uppercase italic sm:text-6xl">Frequently asked questions</h1>
        <p className="mt-4 text-lg text-ink/70">
          Can&apos;t find your answer? Email <a className="font-semibold text-pine-700" href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
        <div className="mt-10">
          <FaqList faqs={storeFaqs} />
        </div>
      </div>
    </div>
  );
}
