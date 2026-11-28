import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/content-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Wild Sports Cards",
  description: `Meet ${site.name}: collectors selling graded and raw sports cards with honest descriptions, real photos, and fast, secure shipping.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <ContentPage
      title="About us"
      href="/about"
      intro="We're collectors first. Wild Sports Cards exists to make buying cards online feel as good as pulling a hit."
    >
      <h2>Our story</h2>
      <p>
        {/* Placeholder copy: replace with the founders' real story. */}
        Wild Sports Cards started the way most card shops do: with a few too many boxes of cards and a love of the hunt.
        We got tired of blurry photos, vague condition notes, and slow shipping, so we built the shop we wanted to buy
        from.
      </p>
      <h2>What we stand for</h2>
      <ul>
        <li>
          <strong>Real photos.</strong> Every card is photographed front and back. The card you see is the card you get.
        </li>
        <li>
          <strong>Honest condition.</strong> We describe raw cards conservatively and list the cert number on every slab.
        </li>
        <li>
          <strong>Fast, safe shipping.</strong> Orders ship in {site.shipping.handlingDays}, tracked and packed to survive
          anything.
        </li>
        <li>
          <strong>Fair prices.</strong> We price against recent sold comps, not wishful asking prices.
        </li>
      </ul>
      <h2>What we sell</h2>
      <p>
        Graded and raw cards across <Link href="/sports/baseball">baseball</Link>,{" "}
        <Link href="/sports/basketball">basketball</Link>, <Link href="/sports/football">football</Link>,{" "}
        <Link href="/sports/hockey">hockey</Link>, and <Link href="/sports/soccer">soccer</Link>, with a focus on rookie
        cards, autographs, and low-numbered parallels.
      </p>
      <h2>We buy cards too</h2>
      <p>
        Selling a collection or a single big card? Email <a href={`mailto:${site.email}`}>{site.email}</a> with photos
        and we&apos;ll get back to you within two business days.
      </p>
    </ContentPage>
  );
}
