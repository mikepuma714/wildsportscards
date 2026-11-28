// Run with: npm test  (Node 22.18+ strips TypeScript types natively)
import assert from "node:assert/strict";
import test from "node:test";
import { bundleNudges, nextFreeShipping, priceCart, shippingOptions, tierFor } from "./pricing.ts";

const item = (sku, cents) => ({ sku, unitAmount: cents });
// Real Bills catalog prices
const CARDS = {
  "BUF-0001": 99,
  "BUF-0002": 299,
  "BUF-0003": 199,
  "BUF-0004": 149,
  "BUF-0005": 199,
  "BUF-0006": 199,
  "BUF-0007": 199,
  "BUF-0008": 349,
  "BUF-0009": 299,
};
const cart = (...skus) => skus.map((s) => item(s, CARDS[s]));

test("tiers come from the live unit amount", () => {
  assert.equal(tierFor(99), "A");
  assert.equal(tierFor(300), "A");
  assert.equal(tierFor(301), "B");
  assert.equal(tierFor(500), "B");
  assert.equal(tierFor(501), "none");
  assert.equal(tierFor(2500), "none");
});

test("example 1: three mid-priced Tier A cards make one $5 bundle", () => {
  const q = priceCart(cart("BUF-0002", "BUF-0003", "BUF-0005"));
  assert.equal(q.subtotalCents, 500);
  assert.equal(q.savingsCents, 197);
  assert.equal(q.bundles.length, 1);
  assert.equal(q.leftovers.length, 0);
});

test("example 2: highest three bundle, cheapest is the leftover", () => {
  const q = priceCart(cart("BUF-0002", "BUF-0003", "BUF-0005", "BUF-0001"));
  assert.equal(q.subtotalCents, 599);
  assert.deepEqual(q.bundles[0].skus, ["BUF-0002", "BUF-0003", "BUF-0005"]);
  assert.deepEqual(q.leftovers.map((l) => l.sku), ["BUF-0001"]);
});

test("example 3: six $1.99 cards are two bundles", () => {
  const q = priceCart(["a", "b", "c", "d", "e", "f"].map((s) => item(s, 199)));
  assert.equal(q.subtotalCents, 1000);
  assert.equal(q.bundles.length, 2);
});

test("example 4: tiers do not mix", () => {
  const q = priceCart(cart("BUF-0003", "BUF-0005", "BUF-0008"));
  assert.equal(q.subtotalCents, 199 + 199 + 349);
  assert.equal(q.bundles.length, 0);
});

test("example 5: both tiers complete", () => {
  const q = priceCart([
    ...cart("BUF-0002", "BUF-0003", "BUF-0005"),
    item("B-1", 349),
    item("B-2", 349),
    item("B-3", 349),
  ]);
  // Tier B list sum is $10.47 > $10.00
  assert.equal(q.subtotalCents, 1500);
  assert.equal(q.bundles.length, 2);
});

test("example 6: three cheap cards are not forced into a $5 bundle", () => {
  const q = priceCart([item("x", 99), item("y", 149), item("z", 199)]);
  assert.equal(q.subtotalCents, 447);
  assert.equal(q.bundles.length, 0);
  assert.equal(q.savingsCents, 0);
});

test("a chunk summing to exactly the bundle price is not bundled", () => {
  const q = priceCart([item("x", 100), item("y", 200), item("z", 200)]);
  assert.equal(q.subtotalCents, 500);
  assert.equal(q.bundles.length, 0);
});

test("example 7: the full catalog (8 Tier A + 1 Tier B) is $15.97", () => {
  const q = priceCart(Object.keys(CARDS).map((s) => item(s, CARDS[s])));
  assert.equal(q.subtotalCents, 1597);
  assert.equal(q.bundles.length, 2);
  assert.deepEqual(q.bundles[0].skus, ["BUF-0002", "BUF-0009", "BUF-0003"]);
  assert.deepEqual(q.leftovers.map((l) => l.sku).sort(), ["BUF-0001", "BUF-0004", "BUF-0008"]);
});

test("example 8: a $25 card is always list price", () => {
  const q = priceCart([item("BIG-1", 2500), ...cart("BUF-0002", "BUF-0003", "BUF-0005")]);
  assert.equal(q.subtotalCents, 3000);
  assert.equal(q.maxListCents, 2500);
});

test("ordering is deterministic regardless of cart order", () => {
  const a = priceCart(cart("BUF-0003", "BUF-0005", "BUF-0006", "BUF-0007"));
  const b = priceCart(cart("BUF-0007", "BUF-0006", "BUF-0005", "BUF-0003"));
  assert.deepEqual(a, b);
  assert.deepEqual(a.bundles[0].skus, ["BUF-0003", "BUF-0005", "BUF-0006"]);
});

const codes = (opts) => opts.map((o) => `${o.code}:${o.amountCents}`);

test("shipping: $5.99 subtotal", () => {
  assert.deepEqual(codes(shippingOptions(599, 299)), ["pickup:0", "envelope:250", "premium:500"]);
});

test("shipping: exactly $15.00 is not free (strict greater-than)", () => {
  assert.deepEqual(codes(shippingOptions(1500, 299)), ["pickup:0", "envelope:250", "premium:500"]);
});

test("shipping: $15.97 gets a free envelope", () => {
  assert.deepEqual(codes(shippingOptions(1597, 349)), ["pickup:0", "envelope:0", "premium:500"]);
});

test("shipping: $26.00 makes both free", () => {
  assert.deepEqual(codes(shippingOptions(2600, 349)), ["pickup:0", "envelope:0", "premium:0"]);
  assert.deepEqual(codes(shippingOptions(2500, 349)), ["pickup:0", "envelope:0", "premium:500"]);
});

test("shipping: a card over $20 hides the envelope", () => {
  assert.deepEqual(codes(shippingOptions(2500, 2500)), ["pickup:0", "premium:500"]);
  assert.deepEqual(codes(shippingOptions(2600, 2500)), ["pickup:0", "premium:0"]);
  // exactly $20.00 is still allowed
  assert.deepEqual(codes(shippingOptions(2000, 2000)), ["pickup:0", "envelope:0", "premium:500"]);
});

test("nudges and free-shipping meter", () => {
  assert.deepEqual(bundleNudges(cart("BUF-0002", "BUF-0003")), [{ tier: "A", label: "3 for $5", need: 1 }]);
  assert.deepEqual(bundleNudges(cart("BUF-0002", "BUF-0003", "BUF-0005")), []);
  assert.equal(nextFreeShipping(599, 299)?.kind, "envelope");
  assert.equal(nextFreeShipping(1597, 299)?.kind, "premium");
  assert.equal(nextFreeShipping(1000, 2500)?.kind, "premium");
  assert.equal(nextFreeShipping(2600, 299), null);
});
