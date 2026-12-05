import { AppWindow } from "@/components/AppWindow";
import { Empty, StatusBadge } from "@/components/content/Badges";
import { Doc, DocHeader, EntryIndex, SideNav, type IndexItem } from "@/components/content/Page";
import { hostOf, KIND_LABEL } from "@/components/content/util";
import { listEntries, str, type PublicEntry } from "@/content/queries";
import { PROJECT_STATUS } from "@/content/types";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects",
  description: "Products, websites, software systems, research projects and experiments — with honest status for each.",
  path: "/projects",
});

const GROUP_LABEL: Record<string, string> = {
  live: "Live products",
  "in-development": "In development",
  prototype: "Prototypes",
  research: "Research",
  archived: "Archived",
};

const item = (p: PublicEntry): IndexItem => {
  return {
    href: `/projects/${p.slug}`,
    title: p.title,
    meta: [<StatusBadge key="s" status={p.data.projectStatus} />, KIND_LABEL[str(p.data.category)], hostOf(p.data.productUrl)],
    summary: str(p.data.summary),
  };
};

export default async function ProjectsPage() {
  const projects = await listEntries("project");
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  const groups = PROJECT_STATUS.map((s) => [s, rest.filter((p) => p.data.projectStatus === s)] as const).filter(([, xs]) => xs.length);

  return (
    <AppWindow
      app="projects"
      path="/projects"
      sidebar={
        <SideNav
          title="Browse"
          links={[...(featured.length ? [{ href: "#featured", label: "Featured" }] : []), ...groups.map(([s]) => ({ href: `#${s}`, label: GROUP_LABEL[s] }))]}
        />
      }
    >
      <JsonLd data={breadcrumbJsonLd([{ name: "Projects", path: "/projects" }])} />
      <Doc wide>
        <DocHeader lede="Things I have built or am building. Each project states its real status: live products are separated from work in progress, prototypes and research." />
        {!projects.length ? <Empty>No projects have been published yet.</Empty> : null}
        {featured.length ? (
          <section id="featured" className="doc-section">
            <h2>Featured</h2>
            <EntryIndex items={featured.map(item)} />
          </section>
        ) : null}
        {groups.map(([s, xs]) => (
          <section key={s} id={s} className="doc-section">
            <h2>{GROUP_LABEL[s]}</h2>
            <EntryIndex items={xs.map(item)} />
          </section>
        ))}
      </Doc>
    </AppWindow>
  );
}
