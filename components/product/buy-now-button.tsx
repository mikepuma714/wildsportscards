"use client";

import { useState } from "react";
import { Zap } from "lucide-react";

export function BuyNowButton({ slug, disabled }: { slug: string; disabled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buyNow() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ slug, qty: 1 }] }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout is unavailable right now.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={buyNow}
        disabled={disabled || loading}
        className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink px-8 py-3.5 font-semibold transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Zap className="size-4" />
        {loading ? "Opening secure checkout…" : "Buy it now"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
