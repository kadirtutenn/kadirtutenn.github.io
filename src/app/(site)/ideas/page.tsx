import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Markdown } from "@/components/content/Markdown";
import { Doc, DocHeader } from "@/components/content/Page";
import { groupBy } from "@/components/content/util";
import { listEntries, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Ideas",
  description: "Future product concepts, observations, business ideas, technical possibilities and unfinished experiments.",
  path: "/ideas",
});

const LABEL: Record<string, string> = {
  product: "Product concepts",
  observation: "Observations",
  business: "Business ideas",
  technical: "Technical possibilities",
  unfinished: "Unfinished experiments",
  other: "Other notes",
};

export default async function IdeasPage() {
  const ideas = await listEntries("idea");
  return (
    <AppWindow app="ideas" path="/ideas">
      <JsonLd data={breadcrumbJsonLd([{ name: "Ideas", path: "/ideas" }])} />
      <Doc>
        <DocHeader lede="A notebook of things worth building or thinking about. These are ideas, not announcements." />
        {!ideas.length ? <Empty>No ideas have been published yet.</Empty> : null}
        {groupBy(ideas, "kind", Object.keys(LABEL)).map(([kind, items]) => (
          <section key={kind} className="doc-section">
            <h2>{LABEL[kind] ?? kind}</h2>
            {items.map((i) => (
              <article key={i.slug} id={i.slug} className="note">
                <h3>{i.title}</h3>
                {str(i.data.summary) ? <p className="note__summary">{str(i.data.summary)}</p> : null}
                <Markdown md={i.body} />
              </article>
            ))}
          </section>
        ))}
      </Doc>
    </AppWindow>
  );
}
