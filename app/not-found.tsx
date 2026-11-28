import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <Image src="/logo.jpg" alt="" width={120} height={120} className="rounded-full" />
      <h1 className="mt-6 font-display text-6xl font-extrabold uppercase italic">Lost the trail</h1>
      <p className="mt-3 max-w-md text-ink/60">
        That page wandered off. The card may have sold, or the link might be wrong.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/shop" className="rounded-full bg-pine-700 px-6 py-3 font-semibold text-white hover:bg-pine-800">
          Shop all cards
        </Link>
        <Link href="/" className="rounded-full border border-ink/15 px-6 py-3 font-semibold hover:bg-white">
          Home
        </Link>
      </div>
    </div>
  );
}
