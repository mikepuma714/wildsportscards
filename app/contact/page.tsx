import type { Metadata } from "next";
import { Mail, MessageSquare, Package } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { site } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Get in touch with ${site.name} about an order, a card, or selling your collection.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl font-extrabold uppercase italic sm:text-6xl">Get in touch</h1>
          <p className="mt-4 text-lg text-ink/70">
            Questions about a card, an order, or selling your collection? We usually reply within one business day.
          </p>
          <ul className="mt-10 space-y-6">
            {[
              { icon: Mail, title: "Email", body: site.email },
              { icon: Package, title: "Order help", body: "Include your order number for the fastest reply." },
              { icon: MessageSquare, title: "Selling cards", body: "Send photos and a list. We buy singles and collections." },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-pine-50 text-pine-700">
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-ink/60">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
