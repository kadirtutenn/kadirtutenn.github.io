import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { ArticleIndex, JournalNav, publishedArticles } from "@/components/content/journal";
import { Doc, DocHeader } from "@/components/content/Page";
import { str } from "@/content/queries";
import { slugify } from "@/content/types";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

async function load(slug: string) {
  const articles = await publishedArticles();
  const inCat = articles.filter((a) => slugify(str(a.data.category)) === slug);
  return { articles, inCat, name: inCat[0] ? str(inCat[0].data.category) : "" };
}

export async function generateStaticParams() {
  const cats = [...new Set((await publishedArticles()).map((a) => slugify(str(a.data.category))).filter(Boolean))];
  return cats.length ? cats.map((category) => ({ category })) : [{ category: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/journal/category/[category]">) {
  const { category } = await params;
  const { name } = await load(category);
  if (!name) return {};
  return pageMetadata({ title: `${name} — Journal`, description: `Articles about ${name}.`, path: `/journal/category/${category}` });
}

async function CategoryPageBody({ params }: { params: PageProps<"/journal/category/[category]">["params"] }) {
  const { category } = await params;
  const { articles, inCat, name } = await load(category);
  if (!inCat.length) notFound();
  const path = `/journal/category/${category}`;
  return (
    <AppWindow app="journal" path={path} title={`${name} — Journal`} sidebar={<JournalNav articles={articles} current={path} />}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Journal", path: "/journal" }, { name, path }])} />
      <Doc wide>
        <DocHeader kicker="Category" title={name} lede={`${inCat.length} ${inCat.length === 1 ? "article" : "articles"}`} />
        <ArticleIndex articles={inCat} />
      </Doc>
    </AppWindow>
  );
}

/** params is URL data: read it inside Suspense so the app shell stays shareable (Next 16 instant navigations). */
export default function CategoryPage({ params }: PageProps<"/journal/category/[category]">) {
  return (
    <Suspense fallback={null}>
      <CategoryPageBody params={params} />
    </Suspense>
  );
}
