import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { Markdown, MdSection } from "@/components/content/Markdown";
import { Doc, DocHeader, Meta, Related } from "@/components/content/Page";
import { fmtRange, visitDays } from "@/components/content/util";
import { getEntry, listSlugs, resolveRefs, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const generateStaticParams = () => listSlugs("place");

export async function generateMetadata({ params }: PageProps<"/places/[slug]">) {
  const e = await getEntry("place", (await params).slug);
  if (!e) return {};
  const where = [str(e.data.city), str(e.data.country)].filter(Boolean).join(", ");
  return pageMetadata({
    title: e.seo.title || e.title,
    description: e.seo.description || `Notes and observations from ${where || e.title}.`,
    path: `/places/${e.slug}`,
    image: e.seo.ogImage || undefined,
  });
}

async function PlacePageBody({ params }: { params: PageProps<"/places/[slug]">["params"] }) {
  const { slug } = await params;
  const e = await getEntry("place", slug);
  if (!e) notFound();
  const articles = await resolveRefs("article", e.data.relatedArticles);
  const d = e.data;
  const days = visitDays(d.visitedFrom, d.visitedTo);
  const path = `/places/${e.slug}`;
  return (
    <AppWindow app="places" path={path} title={e.title}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Place",
            name: e.title,
            address: { "@type": "PostalAddress", addressLocality: str(d.city) || undefined, addressCountry: str(d.countryCode) || str(d.country) },
          },
          breadcrumbJsonLd([{ name: "Places", path: "/places" }, { name: e.title, path }]),
        ]}
      />
      <Doc label={e.title}>
        <DocHeader kicker={<Link href="/places">Places</Link>} title={e.title}>
          <Meta
            items={[
              [str(d.city) !== e.title ? str(d.city) : "", str(d.country)].filter(Boolean).join(", "),
              fmtRange(d.visitedFrom, d.visitedTo, false),
              days > 1 && str(d.visitedFrom).length === 10 ? `${days} days` : "",
              d.favorite === true ? "Favourite" : "",
            ]}
          />
        </DocHeader>
        <Markdown md={e.body} className="prose prose--article" />
        <MdSection title="Observations" md={d.observations} />
        <Related title="Related writing" items={articles.map((a) => ({ href: `/journal/${a.slug}`, title: a.title }))} />
        <p className="more">
          <Link href="/places">All places on the map</Link>
        </p>
      </Doc>
    </AppWindow>
  );
}

/** params is URL data: read it inside Suspense so the app shell stays shareable (Next 16 instant navigations). */
export default function PlacePage({ params }: PageProps<"/places/[slug]">) {
  return (
    <Suspense fallback={null}>
      <PlacePageBody params={params} />
    </Suspense>
  );
}
