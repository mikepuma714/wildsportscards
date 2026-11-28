import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/blog/post-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { getAllPosts } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "The Wild Journal — Sports Card Guides, Player Guides & Market Notes",
  description:
    "Sports card buying guides, grading explainers, player rookie card guides, and hobby market notes from the team at Wild Sports Cards.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getAllPosts();
  const [lead, ...rest] = posts;

  return (
    <div className="container-page py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `${site.name} Journal`,
          url: absoluteUrl("/blog"),
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: absoluteUrl(`/blog/${p.slug}`),
            datePublished: p.date,
          })),
        }}
      />
      <Breadcrumbs items={[{ name: "Journal", href: "/blog" }]} />
      <header className="mt-6 max-w-3xl">
        <h1 className="font-display text-6xl font-extrabold uppercase italic sm:text-7xl">The Wild Journal</h1>
        <p className="mt-3 text-lg text-ink/70">
          Buying guides, grading explainers, player breakdowns, and notes from the hunt.
        </p>
      </header>

      {lead && (
        <Link
          href={`/blog/${lead.slug}`}
          className="bg-topo group mt-10 grid overflow-hidden rounded-3xl text-white md:grid-cols-2"
        >
          <div className="flex flex-col justify-end p-8 sm:p-12">
            <span className="w-fit rounded-full bg-gold-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink">
              Latest · {lead.category}
            </span>
            <h2 className="mt-4 font-display text-4xl font-extrabold uppercase italic leading-tight group-hover:text-gold-300 sm:text-5xl">
              {lead.title}
            </h2>
            <p className="mt-3 text-white/70">{lead.description}</p>
            <p className="mt-6 text-sm text-white/50">
              {formatDate(lead.date)} · {lead.readingMinutes} min read
            </p>
          </div>
          <div className="relative hidden min-h-72 items-center justify-center md:flex">
            <span className="font-display text-[12rem] font-extrabold uppercase italic leading-none text-white/10">
              Read
            </span>
          </div>
        </Link>
      )}

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </div>
  );
}
