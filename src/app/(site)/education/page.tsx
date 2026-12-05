import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Doc, DocHeader, Meta, TagList } from "@/components/content/Page";
import { fmtRange } from "@/components/content/util";
import { arr, listEntries, str, type PublicEntry } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Education",
  description: "University education, relevant courses, certifications and additional training.",
  path: "/education",
});

const SECTIONS = [
  ["degree", "University"],
  ["certification", "Certifications"],
  ["course", "Courses"],
  ["training", "Additional training"],
] as const;

function Item({ e }: { e: PublicEntry }) {
  const url = str(e.data.credentialUrl);
  return (
    <li>
      <h3>{url ? <a href={url}>{e.title}</a> : e.title}</h3>
      <Meta
        items={[
          str(e.data.institution),
          str(e.data.issuer) !== str(e.data.institution) ? str(e.data.issuer) : "",
          fmtRange(e.data.start, e.data.end, false),
        ]}
      />
      {str(e.data.degree) && str(e.data.degree) !== e.title ? <p>{str(e.data.degree)}</p> : null}
      <TagList tags={arr(e.data.courses)} label="Relevant courses" />
    </li>
  );
}

export default async function EducationPage() {
  const all = await listEntries("education");
  return (
    <AppWindow app="education" path="/education">
      <JsonLd data={breadcrumbJsonLd([{ name: "Education", path: "/education" }])} />
      <Doc>
        <DocHeader lede="Formal education, certifications and training." />
        {!all.length ? <Empty>No education entries have been published yet.</Empty> : null}
        {SECTIONS.map(([kind, label]) => {
          const items = all.filter((e) => (str(e.data.kind) || "degree") === kind);
          return items.length ? (
            <section key={kind} className="doc-section">
              <h2>{label}</h2>
              <ol className="cv-list" role="list">
                {items.map((e) => (
                  <Item key={e.slug} e={e} />
                ))}
              </ol>
            </section>
          ) : null;
        })}
      </Doc>
    </AppWindow>
  );
}
