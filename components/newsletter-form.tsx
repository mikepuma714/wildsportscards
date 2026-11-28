"use client";

import { useState } from "react";

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <p className={`mt-4 text-sm font-medium ${tone === "dark" ? "text-gold-300" : "text-pine-700"}`}>
        You&apos;re on the list. Watch your inbox for the next drop.
      </p>
    );
  }

  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      <input
        type="email"
        required
        placeholder="you@email.com"
        aria-label="Email address"
        className={`min-w-0 flex-1 rounded-full px-4 py-2.5 text-sm outline-none ${
          tone === "dark"
            ? "border border-white/15 bg-white/10 text-white placeholder:text-white/40 focus:border-gold-400"
            : "border border-ink/15 bg-white focus:border-pine-500"
        }`}
      />
      <button className="rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-300">
        Join
      </button>
    </form>
  );
}
