import type { Metadata } from "next";
import { ContentPage } from "@/components/content-page";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: `${site.name} ships within ${site.shipping.handlingDays} with tracking. Free local pickup, free envelope over ${formatPrice(site.shipping.envelopeFreeOver)}. ${site.returns.days}-day returns.`,
  alternates: { canonical: "/shipping-returns" },
};

export default function ShippingPage() {
  return (
    <ContentPage
      title="Shipping & returns"
      href="/shipping-returns"
      intro="Fast, safe, and packed like it's our own PC."
    >
      <h2>Shipping options</h2>
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Price</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Local pickup</td>
            <td>Free</td>
            <td>Always available. We&apos;ll arrange pickup after your order.</td>
          </tr>
          <tr>
            <td>Envelope (untracked)</td>
            <td>
              {formatPrice(site.shipping.envelopeRate)} (free over {formatPrice(site.shipping.envelopeFreeOver)})
            </td>
            <td>Not offered when an order includes a card over {formatPrice(site.shipping.envelopeMaxCardValue)}.</td>
          </tr>
          <tr>
            <td>Premium bubble mailer (tracked)</td>
            <td>
              {formatPrice(site.shipping.premiumRate)} (free over {formatPrice(site.shipping.premiumFreeOver)})
            </td>
            <td>Always available, and required for orders with a card over {formatPrice(site.shipping.envelopeMaxCardValue)}.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Free-shipping thresholds are based on your subtotal after bundle discounts. Orders ship within{" "}
        {site.shipping.handlingDays}. We currently ship within the United States. Premium mailer orders include a
        tracking number by email as soon as they ship.
      </p>
      <h2>Card bundles</h2>
      <ul>
        <li>Cards listed at $3.00 or less: any 3 for $5.</li>
        <li>Cards listed from $3.01 to $5.00: any 3 for $10.</li>
        <li>The two groups don&apos;t mix. Bundles are applied automatically in your cart, best deal on your highest-priced cards first.</li>
        <li>If three cards already cost less than the bundle price together, you just pay the lower total.</li>
      </ul>
      <h2>Packaging</h2>
      <ul>
        <li>Raw cards: penny sleeve, top loader, team bag, and cardboard sandwich inside a bubble mailer.</li>
        <li>Graded slabs: bubble wrapped and shipped in a rigid box.</li>
      </ul>
      <h2>Returns</h2>
      <p>
        We accept returns within {site.returns.days} days of delivery for cards returned in the same condition they
        shipped. Graded slabs must be returned with the slab intact and unopened. To start a return, email{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a> with your order number.
      </p>
      <h2>Damaged or lost packages</h2>
      <p>
        If your order arrives damaged or goes missing, contact us within 48 hours of delivery (or expected delivery)
        and we&apos;ll make it right.
      </p>
    </ContentPage>
  );
}
