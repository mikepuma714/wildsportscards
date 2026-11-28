import type { Metadata } from "next";
import { ContentPage } from "@/components/content-page";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: `${site.name} ships within ${site.shipping.handlingDays} with tracking. Free shipping over ${formatPrice(site.shipping.freeThreshold)}. ${site.returns.days}-day returns.`,
  alternates: { canonical: "/shipping-returns" },
};

export default function ShippingPage() {
  return (
    <ContentPage
      title="Shipping & returns"
      href="/shipping-returns"
      intro="Fast, tracked, and packed like it's our own PC."
    >
      <h2>Shipping rates</h2>
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Delivery</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Standard tracked</td>
            <td>3–7 business days</td>
            <td>
              {formatPrice(site.shipping.standardRate)} (free over {formatPrice(site.shipping.freeThreshold)})
            </td>
          </tr>
          <tr>
            <td>Priority insured</td>
            <td>2–3 business days</td>
            <td>{formatPrice(site.shipping.priorityRate)}</td>
          </tr>
        </tbody>
      </table>
      <p>
        Orders ship within {site.shipping.handlingDays}. We currently ship to the United States and Canada. You&apos;ll
        receive a tracking number by email as soon as your order ships.
      </p>
      <h2>Packaging</h2>
      <ul>
        <li>Raw cards: penny sleeve, top loader, team bag, and cardboard sandwich inside a bubble mailer.</li>
        <li>Graded slabs: bubble wrapped and shipped in a rigid box.</li>
        <li>High-value orders ship with signature confirmation.</li>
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
