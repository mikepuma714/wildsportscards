import { cardImages } from "@/lib/images";
import { getAllCards } from "@/lib/inventory";
import { absoluteUrl, site } from "@/lib/site";
import { leagueInfo } from "@/lib/leagues";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Google Merchant Center / free product listings feed (RSS 2.0). Also accepted by Bing and Meta catalogs. */
export async function GET() {
  const cards = await getAllCards();
  const items = cards
    .map((c) => {
      const [image, ...extra] = cardImages(c).map((i) => absoluteUrl(i));
      return `
    <item>
      <g:id>${escape(c.sku)}</g:id>
      <title>${escape(c.title.slice(0, 150))}</title>
      <description>${escape(c.description)}</description>
      <link>${absoluteUrl(`/cards/${c.slug}`)}</link>
      <g:image_link>${escape(image)}</g:image_link>
      ${extra.map((i) => `<g:additional_image_link>${escape(i)}</g:additional_image_link>`).join("")}
      <g:availability>${c.quantity > 0 ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${(c.compareAtPrice ?? c.price).toFixed(2)} USD</g:price>
      ${c.compareAtPrice ? `<g:sale_price>${c.price.toFixed(2)} USD</g:sale_price>` : ""}
      <g:condition>new</g:condition>
      <g:brand>${escape(c.brand)}</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>Arts &amp; Entertainment &gt; Hobbies &amp; Creative Arts &gt; Collectibles &gt; Sports Collectibles</g:google_product_category>
      <g:product_type>Sports Cards &gt; ${escape(leagueInfo[c.league].name)} Cards &gt; ${escape(c.team)}</g:product_type>
      <g:custom_label_0>${c.grader ? `${c.grader} ${c.grade}` : "Raw"}</g:custom_label_0>
      <g:custom_label_1>${c.rookie ? "Rookie" : "Veteran"}</g:custom_label_1>
      <g:custom_label_2>${escape(c.player)}</g:custom_label_2>
      <g:shipping>
        <g:country>US</g:country>
        <g:service>${c.price > site.shipping.envelopeMaxCardValue ? "Premium bubble mailer (tracked)" : "Envelope (untracked)"}</g:service>
        <g:price>${(c.price > site.shipping.envelopeMaxCardValue ? site.shipping.premiumRate : site.shipping.envelopeRate).toFixed(2)} USD</g:price>
      </g:shipping>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escape(site.name)}</title>
    <link>${site.url}</link>
    <description>${escape(site.description)}</description>${items}
  </channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
