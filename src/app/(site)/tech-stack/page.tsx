import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Doc, DocHeader, SideNav } from "@/components/content/Page";
import { groupBy, SKILL_GROUPS, techId } from "@/components/content/util";
import { arr, listEntries, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Tech Stack",
  description: "Languages, frameworks, databases, infrastructure and AI tooling — connected to the projects and work where they are used.",
  path: "/tech-stack",
});

export default async function TechStackPage() {
  const [skills, projects, experience] = await Promise.all([listEntries("skill"), listEntries("project"), listEntries("experience")]);
  const projectBySlug = new Map(projects.map((p) => [p.slug, p]));
  const groups = groupBy(skills, "group", Object.keys(SKILL_GROUPS));
  const usedAt = (tech: string) =>
    [...new Set(experience.filter((e) => arr(e.data.stack).some((t) => techId(t) === techId(tech))).map((e) => str(e.data.company)))];

  return (
    <AppWindow
      app="stack"
      path="/tech-stack"
      sidebar={<SideNav title="Groups" links={groups.map(([g]) => ({ href: `#group-${g}`, label: SKILL_GROUPS[g] ?? g }))} />}
    >
      <JsonLd data={breadcrumbJsonLd([{ name: "Tech Stack", path: "/tech-stack" }])} />
      <Doc wide>
        <DocHeader lede="Technologies I work with, where I have used them, and the decisions behind them. Each entry links to the projects that actually use it." />
        {!skills.length ? <Empty>No technologies have been published yet.</Empty> : null}
        {groups.map(([g, items]) => (
          <section key={g} id={`group-${g}`} className="doc-section">
            <h2>{SKILL_GROUPS[g] ?? g}</h2>
            <dl className="stack-list">
              {items.map((s) => {
                const used = arr(s.data.projects).map((slug) => projectBySlug.get(slug)).filter((p) => p !== undefined);
                const companies = usedAt(s.title);
                const usage = str(s.data.usage);
                const decisions = str(s.data.decisions);
                if (!usage && !decisions && !used.length && !companies.length) return null; // no empty "—" rows
                return (
                  <div key={s.slug} id={techId(s.title)} className="stack-list__item">
                    <dt>{s.title}</dt>
                    <dd>
                      {usage ? <p>{usage}</p> : null}
                      {decisions ? <p className="stack-list__decision">{decisions}</p> : null}
                      {used.length ? (
                        <p className="stack-list__refs">
                          <span className="label">Projects</span>{" "}
                          {used.map((p, i) => (
                            <span key={p.slug}>
                              {i ? ", " : ""}
                              <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                            </span>
                          ))}
                        </p>
                      ) : null}
                      {companies.length && !usage ? (
                        <p className="stack-list__refs">
                          <span className="label">Used at</span> {companies.join(", ")}
                        </p>
                      ) : null}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </Doc>
    </AppWindow>
  );
}
