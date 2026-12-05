import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { ArticleIndex, JournalNav, publishedArticles } from "@/components/content/journal";
import { Doc, DocHeader } from "@/components/content/Page";
import { arr } from "@/content/queries";
import { slugify } from "@/content/types";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

async function load(slug: string) {
  const articles = await publishedArticles();
  const tagged = articles.filter((a) => arr(a.data.tags).some((t) => slugify(t) === slug));
  const name = tagged.length ? arr(tagged[0].data.tags).find((t) => slugify(t) === slug)! : "";
  return { articles, tagged, name };
}

export async function generateStaticParams() {
  const tags = [...new Set((await publishedArticles()).flatMap((a) => arr(a.data.tags).map(slugify)).filter(Boolean))];
  return tags.length ? tags.map((tag) => ({ tag })) : [{ tag: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/journal/tag/[tag]">) {
  const { tag } = await params;
  const { name } = await load(tag);
  if (!name) return {};
  return pageMetadata({ title: `${name} — Journal`, description: `Articles tagged ${name}.`, path: `/journal/tag/${tag}` });
}

async function TagPageBody({ params }: { params: PageProps<"/journal/tag/[tag]">["params"] }) {
  const { tag } = await params;
  const { articles, tagged, name } = await load(tag);
  if (!tagged.length) notFound();
  const path = `/journal/tag/${tag}`;
  return (
    <AppWindow app="journal" path={path} title={`${name} — Journal`} sidebar={<JournalNav articles={articles} current={path} />}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Journal", path: "/journal" }, { name, path }])} />
      <Doc wide>
        <DocHeader kicker="Tag" title={name} lede={`${tagged.length} ${tagged.length === 1 ? "article" : "articles"}`} />
        <ArticleIndex articles={tagged} />
      </Doc>
    </AppWindow>
  );
}

/** params is URL data: read it inside Suspense so the app shell stays shareable (Next 16 instant navigations). */
export default function TagPage({ params }: PageProps<"/journal/tag/[tag]">) {
  return (
    <Suspense fallback={null}>
      <TagPageBody params={params} />
    </Suspense>
  );
}
