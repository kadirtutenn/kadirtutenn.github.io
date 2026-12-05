import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { PairsTable, StatusBadge } from "@/components/content/Badges";
import { Markdown, MdSection } from "@/components/content/Markdown";
import { Doc, DocHeader, Meta, OutLinks, Related, ShareLinks } from "@/components/content/Page";
import { fmtDate, KIND_LABEL, STATUS_NOTE, techId } from "@/components/content/util";
import { arr, getEntry, listEntries, listSlugs, pairs, str } from "@/content/queries";
import { breadcrumbJsonLd, entryUrl, JsonLd, pageMetadata, projectJsonLd } from "@/lib/seo";

export const generateStaticParams = () => listSlugs("project");

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const e = await getEntry("project", (await params).slug);
  if (!e) return {};
  return pageMetadata({
    title: e.seo.title || e.title,
    description: e.seo.description || str(e.data.summary),
    path: `/projects/${e.slug}`,
    image: e.seo.ogImage || str(e.data.coverImage) || undefined,
  });
}

const isVideoFile = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u);

async function ProjectPageBody({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const e = await getEntry("project", slug);
  if (!e) notFound();
  const [projects, articles, skills] = await Promise.all([listEntries("project"), listEntries("article"), listEntries("skill")]);
  const d = e.data;
  const stack = arr(d.stack);
  const known = new Set(skills.map((s) => techId(s.title)));
  const shots = arr(d.screenshots);
  const timeline = pairs(d.timeline);
  const video = str(d.videoUrl);

  const relatedArticles = articles.filter((a) => arr(d.relatedArticles).includes(a.slug) || arr(a.data.relatedProjects).includes(e.slug));
  const relatedProjects = projects
    .filter((p) => p.slug !== e.slug)
    .map((p) => ({ p, shared: arr(p.data.stack).filter((t) => stack.includes(t)).length }))
    .filter((x) => x.shared >= 2)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 4)
    .map(({ p }) => ({ href: `/projects/${p.slug}`, title: p.title, note: str(p.data.summary) }));

  return (
    <AppWindow app="projects" path={`/projects/${e.slug}`} title={e.title}>
      <JsonLd data={[projectJsonLd(e), breadcrumbJsonLd([{ name: "Projects", path: "/projects" }, { name: e.title, path: `/projects/${e.slug}` }])]} />
      <Doc label={e.title}>
        <DocHeader kicker={<Link href="/projects">Projects</Link>} title={e.title} lede={str(d.summary)}>
          <Meta items={[<StatusBadge key="s" status={d.projectStatus} />, KIND_LABEL[str(d.category)]]} />
          {STATUS_NOTE[str(d.projectStatus)] ? <p className="status-note">{STATUS_NOTE[str(d.projectStatus)]}</p> : null}
          <OutLinks
            links={[
              { label: "Visit product", href: str(d.productUrl), primary: true },
              { label: "Live demo", href: str(d.demoUrl) },
              { label: "Source code", href: str(d.repoUrl) },
              ...(video && !isVideoFile(video) ? [{ label: "Watch video", href: video }] : []),
            ]}
          />
        </DocHeader>

        {str(d.coverImage) ? (
          <figure className="figure figure--cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={str(d.coverImage)} alt={`${e.title} — cover`} loading="eager" />
          </figure>
        ) : null}

        <Markdown md={e.body} />
        <MdSection title="Problem" md={d.problem} />
        <MdSection title="Who it is for" md={d.audience} />
        <MdSection title="Solution" md={d.solution} />
        <MdSection title="Technical architecture" md={d.architecture} />

        {stack.length ? (
          <section className="doc-section">
            <h2>Technology stack</h2>
            <ul className="tag-list" role="list">
              {stack.map((t) => (
                <li key={t}>{known.has(techId(t)) ? <Link href={`/tech-stack#${techId(t)}`}>{t}</Link> : t}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <MdSection title="Development process" md={d.process} />
        <MdSection title="My responsibilities" md={d.responsibilities} />
        <MdSection title="Challenges and lessons" md={d.challenges} />

        {pairs(d.metrics).length ? (
          <section className="doc-section">
            <h2>Verified metrics</h2>
            <PairsTable caption="Only figures with a stated source are listed." rows={pairs(d.metrics)} head={["Metric", "Value (source)"]} />
          </section>
        ) : null}

        {video && isVideoFile(video) ? (
          <section className="doc-section">
            <h2>Video</h2>
            <video className="figure" src={video} controls preload="metadata" />
          </section>
        ) : null}

        {shots.length ? (
          <section className="doc-section">
            <h2>Screenshots</h2>
            <div className="shots">
              {shots.map((src, i) => (
                <figure key={src} className="figure">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${e.title} — screenshot ${i + 1}`} loading="lazy" />
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {timeline.length ? (
          <section className="doc-section">
            <h2>Timeline</h2>
            <ol className="timeline timeline--compact" role="list">
              {timeline.map((t) => (
                <li key={t.label + t.value} className="timeline__item">
                  <p className="timeline__when">{fmtDate(t.label) || t.label}</p>
                  <p>{t.value}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <Related title="Related articles" items={relatedArticles.map((a) => ({ href: `/journal/${a.slug}`, title: a.title }))} />
        <Related title="Related projects" items={relatedProjects} />
        <footer className="doc-foot">
          <ShareLinks url={entryUrl(e)} title={e.title} />
        </footer>
      </Doc>
    </AppWindow>
  );
}

/** params is URL data: read it inside Suspense so the app shell stays shareable (Next 16 instant navigations). */
export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={null}>
      <ProjectPageBody params={params} />
    </Suspense>
  );
}
