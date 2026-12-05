import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { categoryHref, publishedArticles, tagHref } from "@/components/content/journal";
import { Markdown } from "@/components/content/Markdown";
import { Doc, DocHeader, Meta, Related, ShareLinks, TagList } from "@/components/content/Page";
import { fmtDay, isoDay } from "@/components/content/util";
import { arr, getEntry, listSlugs, resolveRefs, str } from "@/content/queries";
import { readingMinutes } from "@/content/types";
import { headings } from "@/lib/markdown";
import { articleJsonLd, breadcrumbJsonLd, entryUrl, JsonLd, pageMetadata } from "@/lib/seo";

export const generateStaticParams = () => listSlugs("article");

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">) {
  const e = await getEntry("article", (await params).slug);
  if (!e) return {};
  return pageMetadata({
    title: e.seo.title || e.title,
    description: e.seo.description || str(e.data.excerpt),
    path: `/journal/${e.slug}`,
    type: "article",
    publishedTime: e.publishedAt,
    modifiedTime: e.updatedAt,
    tags: arr(e.data.tags),
    image: e.seo.ogImage || str(e.data.coverImage) || undefined,
  });
}

const DAY = 86_400_000;

async function ArticlePageBody({ params }: { params: PageProps<"/journal/[slug]">["params"] }) {
  const { slug } = await params;
  const e = await getEntry("article", slug);
  if (!e) notFound();
  const [articles, projects] = await Promise.all([publishedArticles(), resolveRefs("project", e.data.relatedProjects)]);

  const toc = headings(e.body);
  const tags = arr(e.data.tags);
  const category = str(e.data.category);
  const wasUpdated = e.publishedAt && e.updatedAt.getTime() - e.publishedAt.getTime() > DAY;

  // Chronological neighbours (articles is newest first).
  const i = articles.findIndex((a) => a.slug === e.slug);
  const newer = i > 0 ? articles[i - 1] : null;
  const older = i >= 0 && i < articles.length - 1 ? articles[i + 1] : null;

  const related = articles
    .filter((a) => a.slug !== e.slug)
    .map((a) => ({ a, score: (str(a.data.category) === category ? 1 : 0) + arr(a.data.tags).filter((t) => tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, 3);

  return (
    <AppWindow app="journal" path={`/journal/${e.slug}`} title={e.title}>
      <JsonLd data={[articleJsonLd(e), breadcrumbJsonLd([{ name: "Journal", path: "/journal" }, { name: e.title, path: `/journal/${e.slug}` }])]} />
      <Doc label={e.title}>
        <DocHeader kicker={category ? <Link href={categoryHref(category)}>{category}</Link> : <Link href="/journal">Journal</Link>} title={e.title} lede={str(e.data.excerpt)}>
          <Meta
            items={[
              e.publishedAt ? (
                <>
                  Published <time dateTime={isoDay(e.publishedAt)}>{fmtDay(e.publishedAt)}</time>
                </>
              ) : (
                ""
              ),
              wasUpdated ? (
                <>
                  Updated <time dateTime={isoDay(e.updatedAt)}>{fmtDay(e.updatedAt)}</time>
                </>
              ) : (
                ""
              ),
              `${readingMinutes(e.body)} min read`,
            ]}
          />
          {str(e.data.updatedNote) ? <p className="status-note">{str(e.data.updatedNote)}</p> : null}
        </DocHeader>

        {str(e.data.coverImage) ? (
          <figure className="figure figure--cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={str(e.data.coverImage)} alt="" loading="eager" />
          </figure>
        ) : null}

        {toc.length >= 3 ? (
          <nav className="toc" aria-label="Contents">
            <h2>Contents</h2>
            <ol>
              {toc.map((h) => (
                <li key={h.id} data-depth={h.depth}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <Markdown md={e.body} className="prose prose--article" />

        <footer className="doc-foot">
          <TagList tags={tags} hrefFor={tagHref} />
          <ShareLinks url={entryUrl(e)} title={e.title} />
        </footer>

        <Related title="Related projects" items={projects.map((p) => ({ href: `/projects/${p.slug}`, title: p.title, note: str(p.data.summary) }))} />
        <Related title="Related articles" items={related.map(({ a }) => ({ href: `/journal/${a.slug}`, title: a.title }))} />

        {newer || older ? (
          <nav className="pager" aria-label="More articles">
            {older ? (
              <Link href={`/journal/${older.slug}`} rel="prev">
                <span className="pager__label">Previous</span> {older.title}
              </Link>
            ) : (
              <span />
            )}
            {newer ? (
              <Link href={`/journal/${newer.slug}`} rel="next">
                <span className="pager__label">Next</span> {newer.title}
              </Link>
            ) : null}
          </nav>
        ) : null}
      </Doc>
    </AppWindow>
  );
}

/** params is URL data: read it inside Suspense so the app shell stays shareable (Next 16 instant navigations). */
export default function ArticlePage({ params }: PageProps<"/journal/[slug]">) {
  return (
    <Suspense fallback={null}>
      <ArticlePageBody params={params} />
    </Suspense>
  );
}
