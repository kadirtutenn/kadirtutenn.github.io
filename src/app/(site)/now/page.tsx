import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { MdSection } from "@/components/content/Markdown";
import { Doc, DocHeader } from "@/components/content/Page";
import { fmtDate } from "@/components/content/util";
import { getSetting, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Now",
  description: "What I am building, learning and researching at the moment.",
  path: "/now",
});

const SECTIONS = [
  ["building", "Building"],
  ["learning", "Learning"],
  ["researching", "Researching"],
  ["interests", "Current interests"],
  ["plans", "Next"],
] as const;

export default async function NowPage() {
  const now = await getSetting("now");
  const updated = str(now.updated);
  const any = SECTIONS.some(([k]) => str(now[k]).trim());
  return (
    <AppWindow app="now" path="/now">
      <JsonLd data={breadcrumbJsonLd([{ name: "Now", path: "/now" }])} />
      <Doc>
        <DocHeader title="Now" lede="A snapshot of what has my attention right now.">
          {updated ? (
            <p className="meta">
              <span>
                Last updated <time dateTime={updated}>{fmtDate(updated)}</time>
              </span>
            </p>
          ) : null}
        </DocHeader>
        {any ? SECTIONS.map(([k, label]) => <MdSection key={k} title={label} md={now[k]} />) : <Empty>Nothing has been written here yet.</Empty>}
      </Doc>
    </AppWindow>
  );
}
