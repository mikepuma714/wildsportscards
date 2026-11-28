import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className="container-page py-10">
      <h1 className="font-display text-5xl font-extrabold uppercase italic">Your cart</h1>
      <CartView />
    </div>
  );
}
