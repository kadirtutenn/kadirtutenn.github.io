export const dynamic = "force-static";
import { Document, Link, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { redirect } from "next/navigation";
import { byStartDesc, fmtRange, groupBy, SKILL_GROUPS } from "@/components/content/util";
import { arr, getSetting, listEntries, pairs, str } from "@/content/queries";
import { absoluteUrl } from "@/lib/site";

/**
 * /resume.pdf — redirects to the owner's uploaded CV when profile.resumePdf is set,
 * otherwise renders a one-column CV from the same content as /resume.
 */

// ponytail: built-in Helvetica only covers WinAnsi; other characters are transliterated
// (ş→s, →→->). Register an embedded TTF if the CV needs full Turkish glyphs.
const WIN_ANSI_EXTRA = new Set("–—‘’“”•…€™");
const pdfSafe = (s: string) =>
  [...s]
    .map((ch) => {
      if (ch.charCodeAt(0) <= 0xff || WIN_ANSI_EXTRA.has(ch)) return ch;
      if (ch === "→") return "->";
      if (ch === "ı") return "i";
      const base = ch.normalize("NFKD").replace(/[̀-ͯ]/g, "");
      return base.length === 1 && base.charCodeAt(0) <= 0xff ? base : "";
    })
    .join("");
const md = (s: string) => pdfSafe(s.replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));

const ink = "#1d1d1f";
const muted = "#5c5c62";
const rule = "#c9c9cf";
const s = StyleSheet.create({
  page: { paddingVertical: 44, paddingHorizontal: 52, fontFamily: "Helvetica", fontSize: 9.5, lineHeight: 1.45, color: ink },
  name: { fontFamily: "Helvetica-Bold", fontSize: 20, marginBottom: 2 },
  headline: { fontSize: 11, color: muted },
  contact: { fontSize: 9, color: muted, marginTop: 4 },
  link: { color: ink, textDecoration: "none" },
  section: { marginTop: 14 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 8.5, letterSpacing: 1.2, textTransform: "uppercase", color: muted, borderBottomWidth: 0.6, borderBottomColor: rule, paddingBottom: 3, marginBottom: 6 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  role: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  when: { color: muted, fontSize: 9 },
  sub: { color: muted, marginBottom: 2 },
  item: { marginBottom: 7 },
  bullet: { flexDirection: "row", marginBottom: 1.5 },
  dot: { width: 10, color: muted },
  bulletText: { flex: 1 },
  skillRow: { flexDirection: "row", marginBottom: 2 },
  skillGroup: { width: 140, fontFamily: "Helvetica-Bold" },
  skillList: { flex: 1 },
  footer: { position: "absolute", bottom: 24, left: 52, right: 52, fontSize: 8, color: muted, flexDirection: "row", justifyContent: "space-between" },
});

const Bullets = ({ items }: { items: string[] }) => (
  <>
    {items.map((t) => (
      <View key={t} style={s.bullet}>
        <Text style={s.dot}>•</Text>
        <Text style={s.bulletText}>{pdfSafe(t)}</Text>
      </View>
    ))}
  </>
);

async function renderCv(): Promise<Uint8Array> {
  const [profile, experience, education, skills, projects] = await Promise.all([
    getSetting("profile"),
    listEntries("experience"),
    listEntries("education"),
    listEntries("skill"),
    listEntries("project"),
  ]);
  const name = str(profile.name) || "Resume";
  const jobs = experience.filter((e) => e.data.kind !== "leadership").sort(byStartDesc);
  const leadership = experience.filter((e) => e.data.kind === "leadership");
  const degrees = education.filter((e) => e.data.kind !== "certification");
  const certs = education.filter((e) => e.data.kind === "certification");
  const selected = projects.filter((p) => p.featured);
  const links = pairs(profile.links).filter((l) => /^https?:\/\//.test(l.value));
  const languages = pairs(profile.languages);
  const site = absoluteUrl("/");

  const doc = (
    <Document title={`${name} — Resume`} author={name} subject="Resume" creator={site}>
      <Page size="A4" style={s.page}>
        <View>
          <Text style={s.name}>{pdfSafe(name)}</Text>
          {str(profile.headline) ? <Text style={s.headline}>{pdfSafe(str(profile.headline))}</Text> : null}
          <Text style={s.contact}>
            {[str(profile.location), site.replace(/^https?:\/\//, "").replace(/\/$/, "")].filter(Boolean).map(pdfSafe).join("  ·  ")}
            {links.map((l) => (
              <Text key={l.value}>
                {"  ·  "}
                <Link src={l.value} style={s.link}>
                  {pdfSafe(l.value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}
                </Link>
              </Text>
            ))}
          </Text>
        </View>

        {str(profile.summary) ? (
          <View style={s.section}>
            <Text style={s.h2}>Summary</Text>
            <Text>{md(str(profile.summary))}</Text>
          </View>
        ) : null}

        {jobs.length ? (
          <View style={s.section}>
            <Text style={s.h2}>Experience</Text>
            {jobs.map((e) => (
              <View key={e.slug} style={s.item} wrap={false}>
                <View style={s.row}>
                  <Text style={s.role}>{pdfSafe(`${e.title}, ${str(e.data.company)}`)}</Text>
                  <Text style={s.when}>{pdfSafe(fmtRange(e.data.start, e.data.end))}</Text>
                </View>
                {str(e.data.location) ? <Text style={s.sub}>{pdfSafe(str(e.data.location))}</Text> : null}
                <Bullets items={arr(e.data.highlights)} />
              </View>
            ))}
          </View>
        ) : null}

        {degrees.length ? (
          <View style={s.section} wrap={false}>
            <Text style={s.h2}>Education</Text>
            {degrees.map((e) => (
              <View key={e.slug} style={s.item}>
                <View style={s.row}>
                  <Text style={s.role}>{pdfSafe(str(e.data.degree) || e.title)}</Text>
                  <Text style={s.when}>{pdfSafe(fmtRange(e.data.start, e.data.end, false))}</Text>
                </View>
                <Text style={s.sub}>{pdfSafe(str(e.data.institution))}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {skills.length ? (
          <View style={s.section} wrap={false}>
            <Text style={s.h2}>Technical skills</Text>
            {groupBy(skills, "group", Object.keys(SKILL_GROUPS)).map(([g, items]) => (
              <View key={g} style={s.skillRow}>
                <Text style={s.skillGroup}>{SKILL_GROUPS[g] ?? g}</Text>
                <Text style={s.skillList}>{pdfSafe(items.map((x) => x.title).join(", "))}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {selected.length ? (
          <View style={s.section}>
            <Text style={s.h2}>Selected projects</Text>
            {selected.map((p) => (
              <View key={p.slug} style={s.item} wrap={false}>
                <Text>
                  <Link src={absoluteUrl(`/projects/${p.slug}`)} style={[s.link, s.role]}>
                    {pdfSafe(p.title)}
                  </Link>
                  {str(p.data.summary) ? ` — ${pdfSafe(str(p.data.summary))}` : ""}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {leadership.length ? (
          <View style={s.section} wrap={false}>
            <Text style={s.h2}>Leadership</Text>
            {leadership.map((e) => (
              <View key={e.slug} style={s.item}>
                <Text style={s.role}>{pdfSafe(`${e.title}, ${str(e.data.company)}`)}</Text>
                <Bullets items={arr(e.data.highlights)} />
              </View>
            ))}
          </View>
        ) : null}

        {certs.length || languages.length ? (
          <View style={s.section} wrap={false}>
            <Text style={s.h2}>{certs.length && languages.length ? "Certifications and languages" : certs.length ? "Certifications" : "Languages"}</Text>
            {certs.map((c) => (
              <Text key={c.slug}>{pdfSafe([c.title, str(c.data.issuer)].filter(Boolean).join(" — "))}</Text>
            ))}
            {languages.map((l) => (
              <Text key={l.label}>{pdfSafe(`${l.label}: ${l.value}`)}</Text>
            ))}
          </View>
        ) : null}

        <View style={s.footer} fixed>
          <Text>{pdfSafe(name)}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
  return new Uint8Array(await renderToBuffer(doc));
}

export async function GET() {
  const profile = await getSetting("profile");
  const uploaded = str(profile.resumePdf);
  if (uploaded) redirect(uploaded);
  const name = (str(profile.name) || "resume").normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
  return new Response(Buffer.from(await renderCv()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name}-CV.pdf"`,
    },
  });
}
