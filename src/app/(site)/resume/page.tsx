import { BASE } from "@/lib/site";
import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { Markdown } from "@/components/content/Markdown";
import { Doc, DocHeader, Meta } from "@/components/content/Page";
import { byStartDesc, fmtRange, groupBy, SKILL_GROUPS } from "@/components/content/util";
import { arr, getSetting, listEntries, pairs, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata, personJsonLd } from "@/lib/seo";

export async function generateMetadata() {
  const p = await getSetting("profile");
  return pageMetadata({
    title: "Resume",
    description: `Resume of ${str(p.name) || "the author"}: experience, education, technical skills and selected projects.`,
    path: "/resume",
    type: "profile",
  });
}

export default async function ResumePage() {
  const [profile, experience, education, skills, projects] = await Promise.all([
    getSetting("profile"),
    listEntries("experience"),
    listEntries("education"),
    listEntries("skill"),
    listEntries("project"),
  ]);
  const jobs = experience.filter((e) => e.data.kind !== "leadership").sort(byStartDesc);
  const leadership = experience.filter((e) => e.data.kind === "leadership");
  const degrees = education.filter((e) => e.data.kind !== "certification");
  const certs = education.filter((e) => e.data.kind === "certification");
  const selected = projects.filter((p) => p.featured);
  const languages = pairs(profile.languages);

  return (
    <AppWindow app="resume" path="/resume">
      <JsonLd data={[personJsonLd(profile, skills.map((s) => s.title)), breadcrumbJsonLd([{ name: "Resume", path: "/resume" }])]} />
      <Doc label="Resume">
        <DocHeader title={str(profile.name)} lede={str(profile.headline)}>
          <Meta items={[str(profile.location)]} />
          <p className="doc-actions">
            <a className="button" href={`${BASE}/resume.pdf`} download>
              Download PDF
            </a>
          </p>
        </DocHeader>

        <section className="doc-section">
          <h2>Summary</h2>
          <Markdown md={profile.summary} />
        </section>

        {jobs.length ? (
          <section className="doc-section">
            <h2>Experience</h2>
            <ol className="cv-list" role="list">
              {jobs.map((e) => (
                <li key={e.slug}>
                  <h3>
                    {e.title}, {str(e.data.company)}
                  </h3>
                  <Meta items={[fmtRange(e.data.start, e.data.end), str(e.data.location)]} />
                  <ul>
                    {arr(e.data.highlights).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
            <p className="more"><Link href="/experience">Full career timeline</Link></p>
          </section>
        ) : null}

        {degrees.length ? (
          <section className="doc-section">
            <h2>Education</h2>
            <ol className="cv-list" role="list">
              {degrees.map((e) => (
                <li key={e.slug}>
                  <h3>{str(e.data.degree) || e.title}</h3>
                  <Meta items={[str(e.data.institution), fmtRange(e.data.start, e.data.end, false)]} />
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {skills.length ? (
          <section className="doc-section">
            <h2>Technical skills</h2>
            <dl className="facts">
              {groupBy(skills, "group", Object.keys(SKILL_GROUPS)).map(([g, items]) => (
                <div key={g}>
                  <dt>{SKILL_GROUPS[g] ?? g}</dt>
                  <dd>{items.map((s) => s.title).join(", ")}</dd>
                </div>
              ))}
            </dl>
            <p className="more"><Link href="/tech-stack">How these are used in practice</Link></p>
          </section>
        ) : null}

        {selected.length ? (
          <section className="doc-section">
            <h2>Selected projects</h2>
            <ul className="plain-list" role="list">
              {selected.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`}>{p.title}</Link> — {str(p.data.summary)}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {leadership.length ? (
          <section className="doc-section">
            <h2>Leadership</h2>
            <ul className="plain-list" role="list">
              {leadership.map((e) => (
                <li key={e.slug}>
                  <strong>{e.title}, {str(e.data.company)}.</strong> {arr(e.data.highlights).join(" ")}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {certs.length ? (
          <section className="doc-section">
            <h2>Certifications</h2>
            <ul className="plain-list" role="list">
              {certs.map((c) => (
                <li key={c.slug}>
                  {str(c.data.credentialUrl) ? <a href={str(c.data.credentialUrl)}>{c.title}</a> : c.title}
                  {str(c.data.issuer) ? ` — ${str(c.data.issuer)}` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {languages.length ? (
          <section className="doc-section">
            <h2>Languages</h2>
            <dl className="facts">
              {languages.map((l) => (
                <div key={l.label}>
                  <dt>{l.label}</dt>
                  <dd>{l.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </Doc>
    </AppWindow>
  );
}
