export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { arr, listEntries, str } from "@/content/queries";
import { CONTENT_TYPES, slugify, type ContentType } from "@/content/types";
import { absoluteUrl } from "@/lib/site";

const STATIC = [
  "/", "/about", "/resume", "/experience", "/education", "/tech-stack", "/projects", "/open-source",
  "/journal", "/lab", "/ideas", "/bookmarks", "/now", "/places", "/interests", "/resume.pdf",
];
const ROUTABLE: ContentType[] = ["project", "article", "lab", "place"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lists = await Promise.all(ROUTABLE.map((t) => listEntries(t)));
  const entries = lists.flat();
  const latest = entries.reduce<Date | undefined>((m, e) => (!m || e.updatedAt > m ? e.updatedAt : m), undefined);

  const articles = lists[ROUTABLE.indexOf("article")];
  // ponytail: category/tag URL segments assume slugify(); align with the CMS journal routes at integration.
  const categories = new Set(articles.map((a) => str(a.data.category)).filter(Boolean).map(slugify));
  const tags = new Set(articles.flatMap((a) => arr(a.data.tags)).map(slugify).filter(Boolean));

  return [
    ...STATIC.map((p) => ({ url: absoluteUrl(p), lastModified: latest })),
    ...entries.map((e) => ({ url: absoluteUrl(`${CONTENT_TYPES[e.type].route}/${e.slug}`), lastModified: e.updatedAt })),
    ...[...categories].map((c) => ({ url: absoluteUrl(`/journal/category/${c}`) })),
    ...[...tags].map((t) => ({ url: absoluteUrl(`/journal/tag/${t}`) })),
  ];
}
