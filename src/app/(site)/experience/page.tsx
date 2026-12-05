import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { Empty, PairsTable } from "@/components/content/Badges";
import { Doc, DocHeader, Meta } from "@/components/content/Page";
import { byStartDesc, fmtRange, humanize, techId } from "@/components/content/util";
import { arr, listEntries, pairs, str, type PublicEntry } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Experience",
  description: "Career timeline: companies, positions, responsibilities, technical contributions and verified achievements.",
  path: "/experience",
});

function Position({ e }: { e: PublicEntry }) {
  const stack = arr(e.data.stack);
  return (
    <li className="timeline__item">
      <p className="timeline__when">{fmtRange(e.data.start, e.data.end)}</p>
      <div>
        <h3>{e.title}</h3>
        <Meta items={[str(e.data.company), str(e.data.location), e.data.kind ? humanize(e.data.kind) : ""]} />
        {arr(e.data.highlights).length ? (
          <ul className="timeline__list">
            {arr(e.data.highlights).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : null}
        <PairsTable caption={`Verified achievements — ${str(e.data.company)}`} rows={pairs(e.data.achievements)} head={["Outcome", "Evidence"]} />
        {stack.length ? (
          <p className="timeline__stack">
            <span className="label">Technologies</span>{" "}
            {stack.map((t, i) => (
              <span key={t}>
                {i ? ", " : ""}
                <Link href={`/tech-stack#${techId(t)}`}>{t}</Link>
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export default async function ExperiencePage() {
  const all = await listEntries("experience");
  const work = all.filter((e) => e.data.kind !== "leadership").sort(byStartDesc);
  const leadership = all.filter((e) => e.data.kind === "leadership");
  return (
    <AppWindow app="experience" path="/experience">
      <JsonLd data={breadcrumbJsonLd([{ name: "Experience", path: "/experience" }])} />
      <Doc wide>
        <DocHeader lede="Where I have worked, what I was responsible for, and the outcomes that can be verified." />
        {!all.length ? <Empty>No positions have been published yet.</Empty> : null}
        {work.length ? (
          <section className="doc-section">
            <h2>Career</h2>
            <ol className="timeline" role="list">
              {work.map((e) => (
                <Position key={e.slug} e={e} />
              ))}
            </ol>
          </section>
        ) : null}
        {leadership.length ? (
          <section className="doc-section">
            <h2>Leadership and community</h2>
            <ol className="timeline" role="list">
              {leadership.map((e) => (
                <Position key={e.slug} e={e} />
              ))}
            </ol>
          </section>
        ) : null}
      </Doc>
    </AppWindow>
  );
}
