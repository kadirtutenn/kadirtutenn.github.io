import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Markdown } from "@/components/content/Markdown";
import { Doc, DocHeader, SideNav } from "@/components/content/Page";
import { listEntries, pairs, str, type PublicEntry } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Interests",
  description: "Football, technology, artificial intelligence, product design, entrepreneurship and other interests.",
  path: "/interests",
});

const hasText = (i: PublicEntry) => Boolean(str(i.data.description) || i.body.trim() || pairs(i.data.items).length);

export default async function InterestsPage() {
  const interests = await listEntries("interest");
  const written = interests.filter(hasText);
  const bare = interests.filter((i) => !hasText(i));
  return (
    <AppWindow app="interests" path="/interests" sidebar={<SideNav title="Interests" links={written.map((i) => ({ href: `#${i.slug}`, label: i.title }))} />}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Interests", path: "/interests" }])} />
      <Doc>
        <DocHeader lede="What I follow, read about and care about outside of work." />
        {!interests.length ? <Empty>No interests have been published yet.</Empty> : null}
        {written.map((i) => (
          <section key={i.slug} id={i.slug} className="doc-section">
            <h2>{i.title}</h2>
            {str(i.data.description) ? <p>{str(i.data.description)}</p> : null}
            <Markdown md={i.body} />
            {pairs(i.data.items).length ? (
              <dl className="facts">
                {pairs(i.data.items).map((it) => (
                  <div key={it.label}>
                    <dt>{it.label}</dt>
                    <dd>{it.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </section>
        ))}
        {bare.length ? (
          <section className="doc-section">
            {written.length ? <h2>Also</h2> : null}
            <ul className="interest-list" role="list">
              {bare.map((i) => (
                <li key={i.slug} id={i.slug}>
                  {i.title}
                </li>
              ))}
            </ul>
            <p className="muted">Longer notes on these are still to be written.</p>
          </section>
        ) : null}
      </Doc>
    </AppWindow>
  );
}
