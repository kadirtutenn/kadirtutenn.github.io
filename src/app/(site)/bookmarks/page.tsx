import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Doc, DocHeader } from "@/components/content/Page";
import { groupBy, hostOf } from "@/components/content/util";
import { listEntries, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Bookmarks",
  description: "Favourite websites, useful tools, research papers, inspiring products, articles and design references.",
  path: "/bookmarks",
});

const LABEL: Record<string, string> = {
  website: "Websites",
  tool: "Tools",
  paper: "Research papers",
  product: "Products",
  article: "Articles",
  design: "Design references",
  discovery: "Internet discoveries",
  other: "Other",
};

export default async function BookmarksPage() {
  const bookmarks = await listEntries("bookmark");
  return (
    <AppWindow app="bookmarks" path="/bookmarks">
      <JsonLd data={breadcrumbJsonLd([{ name: "Bookmarks", path: "/bookmarks" }])} />
      <Doc>
        <DocHeader lede="Links worth keeping, with a note on why each one matters." />
        {!bookmarks.length ? <Empty>No bookmarks have been published yet.</Empty> : null}
        {groupBy(bookmarks, "kind", Object.keys(LABEL)).map(([kind, items]) => (
          <section key={kind} className="doc-section">
            <h2>{LABEL[kind] ?? kind}</h2>
            <ul className="link-list" role="list">
              {items.map((b) => (
                <li key={b.slug}>
                  <a href={str(b.data.url)} target="_blank" rel="noopener" data-outbound>
                    {b.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <span className="link-list__host">{hostOf(b.data.url)}</span>
                  {str(b.data.note) ? <p>{str(b.data.note)}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Doc>
    </AppWindow>
  );
}
