"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

const field =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-ink/10 bg-white p-12 text-center">
        <CheckCircle2 className="size-12 text-pine-600" />
        <p className="mt-4 font-display text-3xl font-extrabold uppercase italic">Message sent</p>
        <p className="mt-2 text-ink/60">Thanks! We&apos;ll be in touch shortly.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="space-y-4 rounded-3xl border border-ink/10 bg-white p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <input className={field} placeholder="Name" required aria-label="Name" />
        <input className={field} type="email" placeholder="Email" required aria-label="Email" />
      </div>
      <select className={field} aria-label="Topic" defaultValue="question">
        <option value="question">Question about a card</option>
        <option value="order">Order help</option>
        <option value="sell">Selling my cards</option>
        <option value="other">Something else</option>
      </select>
      <textarea className={`${field} min-h-40`} placeholder="How can we help?" required aria-label="Message" />
      <button className="w-full rounded-full bg-pine-700 py-3.5 font-semibold text-white transition hover:bg-pine-800">
        Send message
      </button>
    </form>
  );
}
