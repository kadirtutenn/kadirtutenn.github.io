import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { ArticleIndex, JournalNav, publishedArticles } from "@/components/content/journal";
import { Doc, DocHeader } from "@/components/content/Page";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Journal",
  description: "Writing on artificial intelligence, software engineering, system architecture, product development and technology history.",
  path: "/journal",
});

export default async function JournalPage() {
  const articles = await publishedArticles();
  const featured = articles.filter((a) => a.featured);
  return (
    <AppWindow app="journal" path="/journal" sidebar={<JournalNav articles={articles} current="/journal" />}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Journal", path: "/journal" }])} />
      <Doc wide>
        <DocHeader lede="Writing on artificial intelligence, software engineering, building products and technology history." />
        {!articles.length ? <Empty>No articles have been published yet. New writing will appear here and in the RSS feed.</Empty> : null}
        {featured.length ? (
          <section className="doc-section">
            <h2>Featured</h2>
            <ArticleIndex articles={featured} />
          </section>
        ) : null}
        {articles.length ? (
          <section className="doc-section">
            <h2>All articles</h2>
            <ArticleIndex articles={articles} />
          </section>
        ) : null}
      </Doc>
    </AppWindow>
  );
}
