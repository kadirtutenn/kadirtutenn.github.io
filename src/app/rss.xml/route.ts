export const dynamic = "force-static";
import { getSetting, listEntries, str } from "@/content/queries";
import { absoluteUrl } from "@/lib/site";
import { buildRss } from "./rss";

async function feed() {
  const [articles, seo, profile] = await Promise.all([listEntries("article"), getSetting("seo"), getSetting("profile")]);
  const items = [...articles]
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .slice(0, 50)
    .map((a) => ({
      title: a.title,
      link: absoluteUrl(`/journal/${a.slug}`),
      description: str(a.data.excerpt) || a.seo.description,
      category: str(a.data.category),
      pubDate: a.publishedAt ? new Date(a.publishedAt) : null,
    }));
  const name = str(seo.siteName) || str(profile.name) || "Journal";
  return buildRss(
    {
      title: `${name} — Journal`,
      link: absoluteUrl("/journal"),
      description: str(seo.description) || "Writing on software, AI and building products.",
      self: absoluteUrl("/rss.xml"),
    },
    items,
  );
}

export async function GET() {
  return new Response(await feed(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
