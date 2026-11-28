import Link from "next/link";
import type { PostMeta } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { leagueInfo } from "@/lib/leagues";

export function PostCard({ post }: { post: PostMeta }) {
  const colors = post.league ? leagueInfo[post.league].colors : (["#1a4d2e", "#07140c"] as const);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-pine-900/10">
      <Link
        href={`/blog/${post.slug}`}
        className="relative flex aspect-[16/9] items-end overflow-hidden p-5"
        style={{ backgroundImage: `linear-gradient(150deg, ${colors[0]}, ${colors[1]})` }}
      >
        <span className="absolute -right-2 -top-6 whitespace-nowrap font-display text-[8rem] font-extrabold uppercase italic leading-none text-white/10">
          {post.category}
        </span>
        <span className="relative rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
          {post.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl font-bold uppercase italic leading-tight group-hover:text-pine-700">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-ink/70">{post.description}</p>
        <p className="mt-auto pt-4 text-xs text-ink/50">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
