import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageSkeleton } from "@/components/skeletons";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { ProductGrid } from "@/components/product/product-card";
import { getAllPosts, getPost } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { getCardsByPlayer, getCardsByLeague, getFeaturedCards } from "@/lib/inventory";
import { articleJsonLd, faqJsonLd } from "@/lib/jsonld";

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await props.params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    authors: [{ name: post.author }],
    keywords: post.tags,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      tags: post.tags,
    },
  };
}

export default function PostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="article" />}>
      <PostContent params={props.params} />
    </Suspense>
  );
}

async function PostContent({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const shopCards = (
    post.player
      ? await getCardsByPlayer(post.player)
      : post.league
        ? await getCardsByLeague(post.league)
        : await getFeaturedCards(4)
  )
    .filter((c) => c.quantity > 0)
    .slice(0, 4);

  return (
    <article className="container-page py-10">
      <JsonLd data={post.faq.length ? [articleJsonLd(post), faqJsonLd(post.faq)] : articleJsonLd(post)} />
      <Breadcrumbs
        items={[
          { name: "Journal", href: "/blog" },
          { name: post.title, href: `/blog/${post.slug}` },
        ]}
      />

      <header className="mx-auto mt-10 max-w-3xl text-center">
        <span className="rounded-full bg-pine-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-pine-700">
          {post.category}
        </span>
        <h1 className="mt-5 font-display text-5xl font-extrabold uppercase italic leading-[0.95] text-balance sm:text-6xl">
          {post.title}
        </h1>
        <p className="mt-5 text-lg text-ink/70">{post.description}</p>
        <p className="mt-5 text-sm text-ink/50">
          By {post.author} · <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.updated && (
            <>
              {" "}
              · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
            </>
          )}{" "}
          · {post.readingMinutes} min read
        </p>
      </header>

      <div className="mx-auto mt-12 grid max-w-6xl gap-12 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          {post.headings.length > 0 && (
            <nav className="sticky top-28" aria-label="Table of contents">
              <p className="text-xs font-bold uppercase tracking-wider text-ink/50">On this page</p>
              <ul className="mt-3 space-y-2 border-l border-ink/10 text-sm">
                {post.headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-6" : "pl-3"}>
                    <a href={`#${h.id}`} className="text-ink/60 hover:text-pine-700">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>

        <div className="min-w-0">
          <div
            className="prose prose-lg max-w-none prose-headings:font-display prose-headings:uppercase prose-headings:italic prose-headings:font-extrabold prose-h2:text-4xl prose-h3:text-2xl prose-a:text-pine-700 prose-a:font-semibold prose-strong:text-ink prose-table:text-sm prose-th:bg-pine-50 prose-th:px-3 prose-td:px-3"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {post.faq.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-4xl font-extrabold uppercase italic">Frequently asked questions</h2>
              <div className="mt-6">
                <FaqList faqs={post.faq} />
              </div>
            </section>
          )}

          {post.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <li key={t}>
                  <Link
                    href={`/shop?q=${encodeURIComponent(t)}`}
                    className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium text-ink/70 hover:border-pine-500"
                  >
                    #{t}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {shopCards.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-4xl font-extrabold uppercase italic">Shop this story</h2>
          <div className="mt-8">
            <ProductGrid cards={shopCards} />
          </div>
        </section>
      )}
    </article>
  );
}
