import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { MdSection } from "@/components/content/Markdown";
import { Doc, DocHeader, Meta, OutLinks } from "@/components/content/Page";
import { getSetting, listEntries, pairs, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata, personJsonLd } from "@/lib/seo";

export async function generateMetadata() {
  const p = await getSetting("profile");
  return pageMetadata({
    title: "About",
    description: str(p.headline) ? `${str(p.name)} — ${str(p.headline)}.` : "About me.",
    path: "/about",
    type: "profile",
  });
}

export default async function AboutPage() {
  const [profile, about, skills] = await Promise.all([getSetting("profile"), getSetting("about"), listEntries("skill")]);
  const links = pairs(profile.links);
  return (
    <AppWindow app="about" path="/about">
      <JsonLd data={[personJsonLd(profile, skills.map((s) => s.title)), breadcrumbJsonLd([{ name: "About", path: "/about" }])]} />
      <Doc>
        <DocHeader kicker="About me" title={str(profile.name)} lede={str(profile.headline)}>
          <Meta items={[str(profile.location)]} />
        </DocHeader>
        <MdSection title="Introduction" md={about.intro} />
        <MdSection title="Professional identity" md={about.identity} />
        <MdSection title="Interests and motivations" md={about.motivations} />
        <MdSection title="How I build products" md={about.philosophy} />
        <MdSection title="Current focus" md={about.focus} />
        <section className="doc-section">
          <h2>Further reading</h2>
          <ul className="plain-list" role="list">
            <li><Link href="/resume">Resume</Link> — experience, education and skills, with a PDF download.</li>
            <li><Link href="/projects">Projects</Link> — products, systems and experiments.</li>
            <li><Link href="/now">Now</Link> — what I am working on at the moment.</li>
          </ul>
        </section>
        {links.length ? (
          <section className="doc-section">
            <h2>Elsewhere</h2>
            <OutLinks links={links.map((l) => ({ label: l.label, href: l.value }))} />
          </section>
        ) : null}
      </Doc>
    </AppWindow>
  );
}
