import { AppWindow } from "@/components/AppWindow";
import { Empty, EvidenceBadge, EvidenceLegend } from "@/components/content/Badges";
import { Doc, DocHeader, EntryIndex } from "@/components/content/Page";
import { fmtDay, humanize } from "@/components/content/util";
import { listEntries, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "AI Lab",
  description: "Experiments, NLP research, retrieval and agent architectures, benchmarks and open questions — each labelled with its level of evidence.",
  path: "/lab",
});

export default async function LabPage() {
  const entries = await listEntries("lab");
  return (
    <AppWindow app="lab" path="/lab">
      <JsonLd data={breadcrumbJsonLd([{ name: "AI Lab", path: "/lab" }])} />
      <Doc wide>
        <DocHeader lede="Research notes, experiments and benchmarks. Every entry says how much evidence stands behind it — hypotheses and failed experiments included.">
          <EvidenceLegend />
        </DocHeader>
        {entries.length ? (
          <EntryIndex
            items={entries.map((e) => ({
              href: `/lab/${e.slug}`,
              title: e.title,
              meta: [<EvidenceBadge key="e" level={e.data.evidence} />, humanize(e.data.kind), fmtDay(e.publishedAt)],
              summary: str(e.data.summary),
            }))}
          />
        ) : (
          <Empty>No lab entries have been published yet. Experiments will appear here with their evidence level stated.</Empty>
        )}
      </Doc>
    </AppWindow>
  );
}
