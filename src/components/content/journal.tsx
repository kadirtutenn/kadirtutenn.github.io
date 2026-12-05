import Link from "next/link";
import { arr, listEntries, str, type PublicEntry } from "@/content/queries";
import { readingMinutes, slugify } from "@/content/types";
import { EntryIndex, SideNav } from "./Page";
import { fmtDay, isoDay } from "./util";

export const categoryHref = (c: string) => `/journal/category/${slugify(c)}`;
export const tagHref = (t: string) => `/journal/tag/${slugify(t)}`;

/** Newest first (published articles only — listEntries already filters). */
export async function publishedArticles() {
  const xs = await listEntries("article");
  return [...xs].sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
}

export const articleMeta = (a: PublicEntry) => [
  a.publishedAt ? <time key="d" dateTime={isoDay(a.publishedAt)}>{fmtDay(a.publishedAt)}</time> : "",
  str(a.data.category) ? <Link key="c" href={categoryHref(str(a.data.category))}>{str(a.data.category)}</Link> : "",
  `${readingMinutes(a.body)} min read`,
];

export function ArticleIndex({ articles, headingLevel = 3 }: { articles: PublicEntry[]; headingLevel?: 2 | 3 }) {
  return (
    <EntryIndex
      headingLevel={headingLevel}
      items={articles.map((a) => ({ href: `/journal/${a.slug}`, title: a.title, meta: articleMeta(a), summary: str(a.data.excerpt) }))}
    />
  );
}

/** Journal sidebar: categories and tags that have published articles, plus RSS. */
export function JournalNav({ articles, current }: { articles: PublicEntry[]; current?: string }) {
  const cats = [...new Set(articles.map((a) => str(a.data.category)).filter(Boolean))].sort();
  const tags = [...new Set(articles.flatMap((a) => arr(a.data.tags)))].sort((a, b) => a.localeCompare(b));
  return (
    <>
      <SideNav title="Journal" current={current} links={[{ href: "/journal", label: "All articles" }, { href: "/rss.xml", label: "RSS feed" }]} />
      <SideNav title="Categories" current={current} links={cats.map((c) => ({ href: categoryHref(c), label: c }))} />
      <SideNav title="Tags" current={current} links={tags.map((t) => ({ href: tagHref(t), label: t }))} />
    </>
  );
}
