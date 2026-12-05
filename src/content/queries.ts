import "server-only";
import { seedEntries, seedSettings } from "./seed";
import { isPublic, type ContentType, type SettingsKey } from "./types";

/**
 * PUBLIC READ CONTRACT (static build for GitHub Pages).
 * Content comes from src/content/seed at build time — no database.
 */

export type PublicEntry = {
  id: number;
  type: ContentType;
  slug: string;
  title: string;
  featured: boolean;
  sortOrder: number;
  body: string;
  data: Record<string, unknown>;
  seo: { title?: string; description?: string; ogImage?: string };
  publishedAt: Date | null;
  updatedAt: Date;
};

const BUILD_TIME = new Date();

const ALL: PublicEntry[] = seedEntries
  .filter((e) => isPublic({ status: e.status, publishedAt: e.publishedAt ? new Date(e.publishedAt) : null }, BUILD_TIME))
  .map((e, i) => ({
    id: i + 1,
    type: e.type as ContentType,
    slug: e.slug,
    title: e.title,
    featured: Boolean(e.featured),
    sortOrder: e.sortOrder ?? 0,
    body: e.body ?? "",
    data: (e.data ?? {}) as Record<string, unknown>,
    seo: (e.seo ?? {}) as PublicEntry["seo"],
    publishedAt: e.publishedAt ? new Date(e.publishedAt) : null,
    updatedAt: BUILD_TIME,
  }));

const order = (a: PublicEntry, b: PublicEntry) =>
  Number(b.featured) - Number(a.featured) ||
  a.sortOrder - b.sortOrder ||
  (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0) ||
  a.title.localeCompare(b.title);

export async function listEntries(type: ContentType): Promise<PublicEntry[]> {
  return ALL.filter((e) => e.type === type).sort(order);
}

export async function getEntry(type: ContentType, slug: string): Promise<PublicEntry | null> {
  return ALL.find((e) => e.type === type && e.slug === slug) ?? null;
}

/** Slugs for generateStaticParams. Never empty. */
export async function listSlugs(type: ContentType): Promise<{ slug: string }[]> {
  const rows = await listEntries(type);
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: "__none__" }];
}

export async function getSetting<T extends Record<string, unknown> = Record<string, unknown>>(
  key: SettingsKey,
): Promise<Partial<T>> {
  return ((seedSettings as Record<string, unknown>)[key] ?? {}) as Partial<T>;
}

/** Resolve `refs` field slugs into published entries, preserving order. */
export async function resolveRefs(type: ContentType, slugs: unknown): Promise<PublicEntry[]> {
  if (!Array.isArray(slugs) || !slugs.length) return [];
  const all = await listEntries(type);
  return slugs.map((s) => all.find((e) => e.slug === s)).filter((e): e is PublicEntry => Boolean(e));
}

export { isPublic };

/** Typed accessors for jsonb data (keeps pages free of casts). */
export const str = (v: unknown) => (typeof v === "string" ? v : "");
export const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
export const pairs = (v: unknown) => (Array.isArray(v) ? (v as { label: string; value: string }[]) : []);
