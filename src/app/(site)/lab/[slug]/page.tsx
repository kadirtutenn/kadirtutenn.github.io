import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { EvidenceBadge, PairsTable } from "@/components/content/Badges";
import { Markdown } from "@/components/content/Markdown";
import { Doc, DocHeader, Meta, Related, ShareLinks } from "@/components/content/Page";
import { EVIDENCE_LABEL, fmtDay, humanize, isoDay } from "@/components/content/util";
import { getEntry, listSlugs, pairs, resolveRefs, str } from "@/content/queries";
import { breadcrumbJsonLd, entryUrl, JsonLd, pageMetadata } from "@/lib/seo";

export const generateStaticParams = () => listSlugs("lab");

export async function generateMetadata({ params }: PageProps<"/lab/[slug]">) {
  const e = await getEntry("lab", (await params).slug);
  if (!e) return {};
  return pageMetadata({ title: e.seo.title || e.title, description: e.seo.description || str(e.data.summary), path: `/lab/${e.slug}`, type: "article", image: e.seo.ogImage || undefined });
}

async function LabEntryPageBody({ params }: { params: PageProps<"/lab/[slug]">["params"] }) {
  const { slug } = await params;
  const e = await getEntry("lab", slug);
  if (!e) notFound();
  const projects = await resolveRefs("project", e.data.relatedProjects);
  const ev = EVIDENCE_LABEL[str(e.data.evidence)];
  const path = `/lab/${e.slug}`;
  return (
    <AppWindow app="lab" path={path} title={e.title}>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "Article", headline: e.title, description: str(e.data.summary), url: entryUrl(e), datePublished: isoDay(e.publishedAt), dateModified: e.updatedAt.toISOString() },
          breadcrumbJsonLd([{ name: "AI Lab", path: "/lab" }, { name: e.title, path }]),
        ]}
      />
      <Doc label={e.title}>
        <DocHeader kicker={<Link href="/lab">AI Lab</Link>} title={e.title} lede={str(e.data.summary)}>
          <Meta items={[<EvidenceBadge key="e" level={e.data.evidence} />, humanize(e.data.kind), e.publishedAt ? <time dateTime={isoDay(e.publishedAt)}>{fmtDay(e.publishedAt)}</time> : ""]} />
          {ev ? <p className="status-note">Evidence: {ev.label}. {ev.help}</p> : null}
        </DocHeader>
        <Markdown md={e.body} className="prose prose--article" />
        {pairs(e.data.results).length ? (
          <section className="doc-section">
            <h2>Results</h2>
            <PairsTable caption={`Reported results — evidence level: ${ev?.label ?? "not stated"}.`} rows={pairs(e.data.results)} head={["Metric", "Value (setup)"]} />
          </section>
        ) : null}
        <Related title="Related projects" items={projects.map((p) => ({ href: `/projects/${p.slug}`, title: p.title }))} />
        <footer className="doc-foot">
          <ShareLinks url={entryUrl(e)} title={e.title} />
        </footer>
      </Doc>
    </AppWindow>
  );
}

/** params is URL data: read it inside Suspense so the app shell stays shareable (Next 16 instant navigations). */
export default function LabEntryPage({ params }: PageProps<"/lab/[slug]">) {
  return (
    <Suspense fallback={null}>
      <LabEntryPageBody params={params} />
    </Suspense>
  );
}
