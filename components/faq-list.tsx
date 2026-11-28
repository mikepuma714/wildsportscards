import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/blog";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
      {faqs.map((f) => (
        <details key={f.question} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold">
            {f.question}
            <ChevronDown className="size-4 shrink-0 text-ink/40 transition group-open:rotate-180" />
          </summary>
          <p className="pb-5 text-sm leading-relaxed text-ink/70">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
