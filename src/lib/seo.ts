/**
 * SEO helpers (owner: MKT/T7).
 *
 * Usage in a page:
 *
 *   import { pageMetadata, articleJsonLd, breadcrumbJsonLd, JsonLd } from "@/lib/seo";
 *
 *   export async function generateMetadata({ params }: PageProps<"/journal/[slug]">) {
 *     const e = await getEntry("article", (await params).slug);
 *     if (!e) return {};
 *     return pageMetadata({
 *       title: e.seo.title || e.title,
 *       description: e.seo.description || str(e.data.excerpt),
 *       path: `/journal/${e.slug}`,
 *       type: "article",
 *       publishedTime: e.publishedAt,
 *       modifiedTime: e.updatedAt,
 *       tags: arr(e.data.tags),
 *       image: e.seo.ogImage, // omit → the colocated opengraph-image.tsx is used
 *     });
 *   }
 *
 *   // inside the page JSX (server component):
 *   <JsonLd data={[articleJsonLd(e), breadcrumbJsonLd([{ name: "Journal", path: "/journal" }, { name: e.title, path: `/journal/${e.slug}` }])]} />
 *
 * Static pages: `export const metadata = pageMetadata({ title: "Projects", description: "…", path: "/projects" })`.
 * Home/About: `<JsonLd data={personJsonLd(profile, skills.map((s) => s.title))} />`.
 */
import type { Metadata } from "next";
import { createElement } from "react";
import type { PublicEntry } from "../content/queries";
import { CONTENT_TYPES } from "../content/types";
import { absoluteUrl } from "./site";

export const DEFAULT_AUTHOR = "Abdulkadir Tüten";

type PageMetaInput = {
  title: string;
  description?: string;
  path: string;
  /** Explicit image overrides colocated opengraph-image files — leave empty to use them. */
  image?: string;
  type?: "website" | "article" | "profile";
  publishedTime?: Date | string | null;
  modifiedTime?: Date | string | null;
  tags?: string[];
};

const iso = (d?: Date | string | null) => (d ? new Date(d).toISOString() : undefined);

export function pageMetadata({ title, description, path, image, type = "website", publishedTime, modifiedTime, tags }: PageMetaInput): Metadata {
  const url = absoluteUrl(path);
  const images = image ? [{ url: image.startsWith("http") ? image : absoluteUrl(image) }] : undefined;
  const openGraph: Metadata["openGraph"] =
    type === "article"
      ? { type, url, title, description, publishedTime: iso(publishedTime), modifiedTime: iso(modifiedTime), tags, authors: [DEFAULT_AUTHOR] }
      : { type, url, title, description };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: images ? { ...openGraph, images } : openGraph,
    twitter: { card: "summary_large_image", title, description, ...(images ? { images } : {}) },
  };
}

// ---------- JSON-LD ----------

type Json = Record<string, unknown>;
type Pair = { label: string; value: string };

const httpOnly = (v: unknown): v is string => typeof v === "string" && /^https?:\/\//i.test(v);
const s = (v: unknown) => (typeof v === "string" ? v : "");
export const entryUrl = (e: Pick<PublicEntry, "type" | "slug">) => absoluteUrl(`${CONTENT_TYPES[e.type].route}/${e.slug}`);
const imageFor = (e: PublicEntry) => {
  const img = e.seo.ogImage || s(e.data.coverImage);
  return img ? (img.startsWith("http") ? img : absoluteUrl(img)) : `${entryUrl(e)}/opengraph-image`;
};

export function personJsonLd(profile: Record<string, unknown>, skills: string[] = []): Json {
  const links = Array.isArray(profile.links) ? (profile.links as Pair[]) : [];
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s(profile.name) || DEFAULT_AUTHOR,
    jobTitle: s(profile.headline) || undefined,
    url: absoluteUrl("/"),
    image: httpOnly(profile.avatar) ? profile.avatar : undefined,
    sameAs: links.map((l) => l.value).filter(httpOnly),
    alumniOf: { "@type": "CollegeOrUniversity", name: "Istanbul Technical University", alternateName: "ITU" },
    knowsAbout: skills.length ? skills : undefined,
  };
}

const author = (name = DEFAULT_AUTHOR) => ({ "@type": "Person", name, url: absoluteUrl("/about") });

export function articleJsonLd(e: PublicEntry, authorName?: string): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: e.title,
    description: e.seo.description || s(e.data.excerpt) || undefined,
    url: entryUrl(e),
    mainEntityOfPage: entryUrl(e),
    image: imageFor(e),
    datePublished: iso(e.publishedAt),
    dateModified: iso(e.updatedAt),
    keywords: Array.isArray(e.data.tags) ? (e.data.tags as string[]).join(", ") : undefined,
    articleSection: s(e.data.category) || undefined,
    author: author(authorName),
  };
}

const APP_CATEGORIES = new Set(["product", "website", "application", "system"]);

export function projectJsonLd(e: PublicEntry, authorName?: string): Json {
  const isApp = APP_CATEGORIES.has(s(e.data.category));
  return {
    "@context": "https://schema.org",
    "@type": isApp ? "SoftwareApplication" : "CreativeWork",
    name: e.title,
    description: e.seo.description || s(e.data.summary) || undefined,
    url: [e.data.productUrl, e.data.demoUrl].find(httpOnly) ?? entryUrl(e),
    mainEntityOfPage: entryUrl(e),
    image: imageFor(e),
    codeRepository: httpOnly(e.data.repoUrl) ? e.data.repoUrl : undefined,
    applicationCategory: isApp ? (s(e.data.category) === "website" ? "WebApplication" : "DeveloperApplication") : undefined,
    operatingSystem: isApp ? "Web" : undefined,
    creativeWorkStatus: s(e.data.projectStatus) || undefined,
    keywords: Array.isArray(e.data.stack) ? (e.data.stack as string[]).join(", ") : undefined,
    author: author(authorName),
    datePublished: iso(e.publishedAt),
    dateModified: iso(e.updatedAt),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

/** JSON for a <script> body: `<`, `>`, `&`, U+2028/9 escaped so content can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/** Server component: `<JsonLd data={obj | obj[]} />`. */
export function JsonLd({ data }: { data: Json | Json[] }) {
  return createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: serializeJsonLd(data) } });
}
