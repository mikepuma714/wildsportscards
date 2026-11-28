import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Mail, Package, Truck } from "lucide-react";
import { decodeItems } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { ClearPurchased } from "./clear-purchased";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

export default function SuccessPage(props: PageProps<"/checkout/success">) {
  return (
    <div className="container-page py-16">
      <Suspense fallback={<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-3xl bg-ink/5" />}>
        <Confirmation searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

async function Confirmation({ searchParams }: Pick<PageProps<"/checkout/success">, "searchParams">) {
  const params = await searchParams;
  const sessionId = str(params.session_id);
  let orderRef = str(params.ref) ?? "WSC-DEMO";
  let email: string | null | undefined;
  let total = Number(str(params.total)) || undefined;

  if (sessionId && isStripeConfigured()) {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    orderRef = `WSC-${session.id.slice(-8).toUpperCase()}`;
    email = session.customer_details?.email;
    total = session.amount_total ? session.amount_total / 100 : undefined;
  }

  const slugs = decodeItems(str(params.items)).map((i) => i.slug);
  const steps = [
    { icon: Mail, title: "Confirmation email", body: email ? `Sent to ${email}.` : "A receipt is on its way to your inbox." },
    { icon: Package, title: "Packed with care", body: `We pack and ship within ${site.shipping.handlingDays}.` },
    { icon: Truck, title: "Tracking", body: "You'll get a tracking number as soon as it ships." },
  ];

  return (
    <div className="mx-auto max-w-2xl text-center">
      <ClearPurchased slugs={slugs} />
      <div className="mx-auto grid size-20 place-items-center rounded-full bg-pine-50 text-pine-600">
        <CheckCircle2 className="size-10" />
      </div>
      <h1 className="mt-6 font-display text-5xl font-extrabold uppercase italic sm:text-6xl">
        Nice pickup<span className="text-gold-500">!</span>
      </h1>
      <p className="mt-3 text-lg text-ink/70">
        Order <strong className="text-ink">{orderRef}</strong> is confirmed
        {total ? (
          <>
            {" "}
            · <strong className="text-ink">{formatPrice(total)}</strong>
          </>
        ) : null}
        .
      </p>
      {params.demo && (
        <p className="mx-auto mt-4 max-w-md rounded-xl bg-gold-200/50 px-4 py-2 text-sm">
          This was a demo order. No payment was taken.
        </p>
      )}

      <ul className="mt-10 grid gap-4 text-left sm:grid-cols-3">
        {steps.map(({ icon: Icon, title, body }) => (
          <li key={title} className="rounded-2xl border border-ink/10 bg-white p-5">
            <Icon className="size-5 text-pine-600" />
            <p className="mt-3 font-semibold">{title}</p>
            <p className="mt-1 text-sm text-ink/60">{body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="rounded-full bg-pine-700 px-7 py-3.5 font-semibold text-white hover:bg-pine-800">
          Keep hunting
        </Link>
        <Link href="/blog" className="rounded-full border border-ink/15 px-7 py-3.5 font-semibold hover:bg-white">
          Read the journal
        </Link>
      </div>
    </div>
  );
}
