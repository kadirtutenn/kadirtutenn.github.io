import type { Metadata } from "next";
import { slugify } from "@/content/types";
import type { PublicEntry } from "@/content/queries";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2023-09" → "Sep 2023", "2023" → "2023", "2023-09-04" → "4 Sep 2023", "" → "". */
export function fmtDate(d: unknown): string {
  if (typeof d !== "string" || !d) return "";
  const [y, m, day] = d.split("-");
  if (!m) return y;
  const mon = MONTHS[Number(m) - 1] ?? m;
  return day ? `${Number(day)} ${mon} ${y}` : `${mon} ${y}`;
}

/** "Sep 2023 – Present" / "Sep 2019 – Jul 2024" / "" (no start). `openEnded` = empty end means present. */
export function fmtRange(start: unknown, end: unknown, openEnded = true): string {
  const s = fmtDate(start);
  if (!s) return "";
  const e = fmtDate(end) || (openEnded ? "Present" : "");
  return e && e !== s ? `${s} – ${e}` : s;
}

/** Newest first by data.start; entries without a start keep their sortOrder after dated ones. */
export const byStartDesc = (a: PublicEntry, b: PublicEntry) =>
  String(b.data.start ?? "").localeCompare(String(a.data.start ?? "")) || a.sortOrder - b.sortOrder;

export const STATUS_LABEL: Record<string, string> = {
  live: "Live",
  "in-development": "In Development",
  prototype: "Prototype",
  research: "Research",
  archived: "Archived",
};

/** One honest sentence per status, shown on project pages. */
export const STATUS_NOTE: Record<string, string> = {
  live: "Live: publicly available and in use.",
  "in-development": "In development: being built, not yet a finished product.",
  prototype: "Prototype: a working experiment, not a product.",
  research: "Research: an investigation, not a product.",
  archived: "Archived: no longer maintained.",
};

/** "https://www.example.com/x" → "example.com"; "" for invalid or relative URLs. */
export const hostOf = (u: unknown) => {
  try {
    return new URL(String(u)).host.replace(/^www\./, "");
  } catch {
    return "";
  }
};

export const EVIDENCE_LABEL: Record<string, { label: string; help: string }> = {
  hypothesis: { label: "Hypothesis", help: "An idea or expectation not yet tested." },
  experimental: { label: "Experimental", help: "Tried in experiments; results are preliminary." },
  verified: { label: "Verified", help: "Reproduced with recorded setup and results." },
  unvalidated: { label: "Unvalidated", help: "Observed or claimed, but not independently checked." },
};

export const SKILL_GROUPS: Record<string, string> = {
  languages: "Programming languages",
  frameworks: "Frameworks and libraries",
  databases: "Databases",
  cloud: "Cloud and infrastructure",
  distributed: "Distributed systems",
  "ai-ml": "AI and machine learning",
  tooling: "Development and deployment tools",
};

export const KIND_LABEL: Record<string, string> = {
  product: "Product",
  website: "Website",
  application: "Application",
  system: "Software system",
  personal: "Personal project",
  research: "Research",
  experiment: "Experiment",
};

/** Readable label for a select value: "open-question" → "Open question". */
export const humanize = (v: unknown) => {
  const s = String(v ?? "").replace(/-/g, " ");
  return s ? s[0].toUpperCase() + s.slice(1) : "";
};

/** Published date for display: "5 Dec 2026". */
export const fmtDay = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

/** ISO date for <time dateTime>. */
export const isoDay = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);

/** Anchor id for a technology on /tech-stack (matches seed skill slugs). */
export const techId = (name: string) => slugify(name);

export function pageMeta(title: string, description: string, path: string, seo?: PublicEntry["seo"]): Metadata {
  const t = seo?.title || title;
  const d = seo?.description || description;
  return {
    title: t,
    description: d || undefined,
    alternates: { canonical: path },
    openGraph: { title: t, description: d || undefined, url: path, ...(seo?.ogImage ? { images: [seo.ogImage] } : {}) },
  };
}

// ---------- places ----------

const DAY = 86_400_000;

/** "2023" | "2023-05" | "2023-05-04" → inclusive UTC ms range covered by that date (null if unparseable). */
function period(d: unknown): { from: number; to: number } | null {
  const m = typeof d === "string" ? /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(d) : null;
  if (!m) return null;
  const y = Number(m[1]);
  if (!m[2]) return { from: Date.UTC(y, 0, 1), to: Date.UTC(y, 11, 31) };
  const mo = Number(m[2]) - 1;
  if (!m[3]) return { from: Date.UTC(y, mo, 1), to: Date.UTC(y, mo + 1, 0) };
  const day = Date.UTC(y, mo, Number(m[3]));
  return { from: day, to: day };
}

/** Visit interval from visitedFrom..visitedTo (to defaults to from). null without a valid start or if reversed. */
export function visitSpan(from: unknown, to: unknown) {
  const a = period(from);
  if (!a) return null;
  const b = period(to) ?? a;
  return b.to < a.from ? null : { from: a.from, to: b.to };
}

/** Inclusive days of one visit. */
export const visitDays = (from: unknown, to: unknown) => {
  const s = visitSpan(from, to);
  return s ? Math.round((s.to - s.from) / DAY) + 1 : 0;
};

export type PlaceStats = { places: number; countries: number; cities: number; trips: number; days: number; favorites: number };

/**
 * Statistics from published place entries only. A trip = one distinct visit period
 * (places sharing dates belong to the same trip); days = union of visit periods, so
 * several cities on one trip are not double-counted.
 */
export function placeStats(places: Pick<PublicEntry, "data">[]): PlaceStats {
  const key = (v: unknown) => String(v ?? "").trim().toLowerCase();
  const countries = new Set(places.map((p) => key(p.data.country)).filter(Boolean));
  const cities = new Set(places.filter((p) => key(p.data.city)).map((p) => `${key(p.data.country)}/${key(p.data.city)}`));
  const spans = places
    .map((p) => visitSpan(p.data.visitedFrom, p.data.visitedTo))
    .filter((s): s is { from: number; to: number } => s !== null)
    .sort((a, b) => a.from - b.from);
  let trips = 0;
  let days = 0;
  let cur: { from: number; to: number } | null = null;
  for (const s of spans) {
    if (cur && s.from <= cur.to + DAY) cur.to = Math.max(cur.to, s.to);
    else {
      if (cur) days += Math.round((cur.to - cur.from) / DAY) + 1;
      cur = { ...s };
      trips++;
    }
  }
  if (cur) days += Math.round((cur.to - cur.from) / DAY) + 1;
  return {
    places: places.length,
    countries: countries.size,
    cities: cities.size,
    trips,
    days,
    favorites: places.filter((p) => p.data.favorite === true).length,
  };
}

/** Group entries by a data key, keeping first-seen order. */
export function groupBy(items: PublicEntry[], key: string, order: readonly string[] = []) {
  const map = new Map<string, PublicEntry[]>(order.map((k) => [k, []]));
  for (const e of items) {
    const k = String(e.data[key] ?? "") || "other";
    map.set(k, [...(map.get(k) ?? []), e]);
  }
  return [...map].filter(([, v]) => v.length);
}
