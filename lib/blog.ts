import fs from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import matter from "gray-matter";
import { marked } from "marked";
import { slugify } from "./format";
import type { League } from "./types";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type Faq = { question: string; answer: string };

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  author: string;
  category: string;
  tags: string[];
  league?: League;
  player?: string;
  faq: Faq[];
  readingMinutes: number;
};

export type Heading = { id: string; text: string; level: number };
export type Post = PostMeta & { html: string; markdown: string; headings: Heading[] };

async function readPost(file: string): Promise<Post> {
  const raw = await fs.readFile(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = file.replace(/\.mdx?$/, "");
  const headings: Heading[] = [];

  const renderer = new marked.Renderer();
  renderer.heading = ({ tokens, depth }) => {
    const text = tokens.map((t) => ("text" in t ? t.text : "")).join("");
    const id = slugify(text);
    if (depth === 2 || depth === 3) headings.push({ id, text, level: depth });
    return `<h${depth} id="${id}">${marked.parseInline(text)}</h${depth}>`;
  };

  const html = await marked.parse(content, { renderer });
  const words = content.split(/\s+/).length;

  return {
    slug,
    title: data.title,
    description: data.description,
    date: new Date(data.date).toISOString(),
    updated: data.updated ? new Date(data.updated).toISOString() : undefined,
    author: data.author ?? "Wild Sports Cards",
    category: data.category ?? "Guides",
    tags: data.tags ?? [],
    league: data.league,
    player: data.player,
    faq: data.faq ?? [],
    readingMinutes: Math.max(1, Math.round(words / 230)),
    html,
    markdown: content,
    headings,
  };
}

export async function getAllPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  const files = (await fs.readdir(BLOG_DIR)).filter((f) => /\.mdx?$/.test(f));
  const posts = await Promise.all(files.map(readPost));
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
  return (await getAllPosts()).find((p) => p.slug === slug);
}
