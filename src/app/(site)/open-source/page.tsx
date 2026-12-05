import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Doc, DocHeader, Meta } from "@/components/content/Page";
import { groupBy, hostOf, humanize } from "@/components/content/util";
import { getSetting, listEntries, pairs, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Open Source",
  description: "Public repositories, contributions, libraries, tools and technical experiments with links to the source.",
  path: "/open-source",
});

const ORDER = ["repository", "library", "tool", "contribution", "experiment"];
const LABEL: Record<string, string> = {
  repository: "Repositories",
  library: "Libraries",
  tool: "Tools",
  contribution: "Contributions",
  experiment: "Technical experiments",
};

export default async function OpenSourcePage() {
  const [repos, profile] = await Promise.all([listEntries("opensource"), getSetting("profile")]);
  const github = pairs(profile.links).find((l) => hostOf(l.value) === "github.com");
  return (
    <AppWindow app="opensource" path="/open-source">
      <JsonLd data={breadcrumbJsonLd([{ name: "Open Source", path: "/open-source" }])} />
      <Doc wide>
        <DocHeader lede="Code I have published. Every entry links straight to its source.">
          {github ? (
            <p className="meta">
              <a href={github.value} target="_blank" rel="noopener">
                All repositories on GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          ) : null}
        </DocHeader>
        {!repos.length ? <Empty>No repositories have been published yet.</Empty> : null}
        {groupBy(repos, "kind", ORDER).map(([kind, items]) => (
          <section key={kind} className="doc-section">
            <h2>{LABEL[kind] ?? humanize(kind)}</h2>
            <ol className="entry-index" role="list">
              {items.map((r) => (
                <li key={r.slug}>
                  <h3 className="entry-index__title">
                    <a href={str(r.data.repoUrl)} target="_blank" rel="noopener">
                      {r.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                  <Meta items={[str(r.data.language), hostOf(r.data.repoUrl)]} />
                  {str(r.data.summary) ? <p className="entry-index__summary">{str(r.data.summary)}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </Doc>
    </AppWindow>
  );
}
