/** Pure RSS 2.0 builder (no server deps, unit-tested). */

export type RssItem = { title: string; link: string; description?: string; category?: string; pubDate: Date | null };

// XML 1.0 forbids most C0 control chars; drop them, then escape markup.
export const xmlEscape = (v: string) =>
  v
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export function buildRss(channel: { title: string; link: string; description: string; self: string }, items: RssItem[]) {
  const e = xmlEscape;
  const latest = items.find((i) => i.pubDate)?.pubDate;
  const body = items
    .map(
      (i) => `    <item>
      <title>${e(i.title)}</title>
      <link>${e(i.link)}</link>
      <guid isPermaLink="true">${e(i.link)}</guid>${i.pubDate ? `\n      <pubDate>${i.pubDate.toUTCString()}</pubDate>` : ""}${
        i.description ? `\n      <description>${e(i.description)}</description>` : ""
      }${i.category ? `\n      <category>${e(i.category)}</category>` : ""}
    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${e(channel.title)}</title>
    <link>${e(channel.link)}</link>
    <description>${e(channel.description)}</description>
    <language>en</language>
    <atom:link href="${e(channel.self)}" rel="self" type="application/rss+xml"/>${
      latest ? `\n    <lastBuildDate>${latest.toUTCString()}</lastBuildDate>` : ""
    }
${body}
  </channel>
</rss>
`;
}
