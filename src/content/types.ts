import { z } from "zod";

/**
 * CONTENT CONTRACT — single source of truth for every content type.
 * Drives: Zod validation (server), admin forms (CMS), public rendering.
 * Type-specific values are stored in entries.data (jsonb).
 */

export type FieldKind =
  | "text" // single line
  | "textarea" // plain multi-line
  | "markdown" // rich text (Tiptap <-> Markdown)
  | "url"
  | "date" // YYYY-MM-DD or YYYY-MM
  | "select"
  | "tags" // string[]
  | "refs" // string[] of slugs of `refType`
  | "bool"
  | "number"
  | "image" // asset URL
  | "images" // asset URL[]
  | "pairs"; // {label,value}[] e.g. metrics, timeline

export interface Field {
  name: string;
  label: string;
  kind: FieldKind;
  options?: readonly string[];
  refType?: "project" | "article";
  required?: boolean;
  help?: string;
}

export const STATUSES = ["draft", "published", "archived"] as const;
export type Status = (typeof STATUSES)[number];

export const PROJECT_STATUS = ["live", "in-development", "prototype", "research", "archived"] as const;
export const ARTICLE_CATEGORIES = [
  "Artificial Intelligence",
  "Software Engineering",
  "System Architecture",
  "AI Research",
  "Product Development",
  "Entrepreneurship",
  "Build in Public",
  "Technology History",
  "Personal Thoughts",
  "Travel and Culture",
] as const;
export const EVIDENCE = ["hypothesis", "experimental", "verified", "unvalidated"] as const;

const f = (name: string, label: string, kind: FieldKind, extra: Partial<Field> = {}): Field => ({
  name,
  label,
  kind,
  ...extra,
});

export const CONTENT_TYPES = {
  project: {
    label: "Projects",
    singular: "Project",
    route: "/projects",
    fields: [
      f("summary", "Summary", "textarea", { required: true }),
      f("projectStatus", "Project status", "select", { options: PROJECT_STATUS, required: true }),
      f("category", "Category", "select", {
        options: ["product", "website", "application", "system", "personal", "research", "experiment"],
      }),
      f("coverImage", "Cover image", "image"),
      f("screenshots", "Screenshots", "images"),
      f("videoUrl", "Video URL", "url"),
      f("demoUrl", "Demo URL", "url"),
      f("productUrl", "Product URL", "url"),
      f("repoUrl", "Repository URL", "url"),
      f("problem", "Problem statement", "markdown"),
      f("audience", "Target audience", "markdown"),
      f("solution", "Solution", "markdown"),
      f("architecture", "Technical architecture", "markdown"),
      f("stack", "Technology stack", "tags"),
      f("process", "Development process", "markdown"),
      f("responsibilities", "My responsibilities", "markdown"),
      f("challenges", "Challenges & lessons", "markdown"),
      f("metrics", "Verified metrics", "pairs", { help: "Only verified numbers. label | value (source)" }),
      f("timeline", "Timeline", "pairs", { help: "date | milestone" }),
      f("relatedArticles", "Related articles", "refs", { refType: "article" }),
    ],
  },
  article: {
    label: "Journal",
    singular: "Article",
    route: "/journal",
    fields: [
      f("excerpt", "Excerpt", "textarea"),
      f("category", "Category", "select", { options: ARTICLE_CATEGORIES, required: true }),
      f("tags", "Tags", "tags"),
      f("coverImage", "Cover image", "image"),
      f("updatedNote", "Update note", "text"),
      f("relatedProjects", "Related projects", "refs", { refType: "project" }),
    ],
  },
  lab: {
    label: "AI Lab",
    singular: "Lab entry",
    route: "/lab",
    fields: [
      f("summary", "Summary", "textarea", { required: true }),
      f("kind", "Kind", "select", {
        options: ["experiment", "nlp-research", "retrieval", "agentic", "benchmark", "evaluation", "finding", "note", "open-question", "failed"],
        required: true,
      }),
      f("evidence", "Evidence level", "select", { options: EVIDENCE, required: true }),
      f("results", "Benchmark results", "pairs", { help: "metric | value (setup)" }),
      f("relatedProjects", "Related projects", "refs", { refType: "project" }),
    ],
  },
  idea: {
    label: "Ideas",
    singular: "Idea",
    route: "/ideas",
    fields: [
      f("kind", "Kind", "select", { options: ["product", "observation", "business", "technical", "unfinished"] }),
      f("summary", "Summary", "textarea"),
    ],
  },
  bookmark: {
    label: "Bookmarks",
    singular: "Bookmark",
    route: "/bookmarks",
    fields: [
      f("url", "URL", "url", { required: true }),
      f("kind", "Kind", "select", { options: ["website", "tool", "paper", "product", "article", "design", "discovery"] }),
      f("note", "Why it matters", "textarea"),
    ],
  },
  place: {
    label: "Places",
    singular: "Place",
    route: "/places",
    fields: [
      f("country", "Country", "text", { required: true }),
      f("countryCode", "Country code (ISO-2)", "text"),
      f("city", "City / place", "text"),
      f("lat", "Latitude", "number", { required: true }),
      f("lng", "Longitude", "number", { required: true }),
      f("visitedFrom", "Visited from", "date"),
      f("visitedTo", "Visited to", "date"),
      f("favorite", "Favorite", "bool"),
      f("observations", "Cultural observations", "markdown"),
      f("relatedArticles", "Related articles", "refs", { refType: "article" }),
    ],
  },
  interest: {
    label: "Interests",
    singular: "Interest",
    route: "/interests",
    fields: [f("description", "Description", "textarea"), f("items", "Collection items", "pairs", { help: "name | note" })],
  },
  experience: {
    label: "Experience",
    singular: "Position",
    route: "/experience",
    fields: [
      f("company", "Company", "text", { required: true }),
      f("location", "Location", "text"),
      f("start", "Start", "date", { required: true }),
      f("end", "End (empty = present)", "date"),
      f("kind", "Kind", "select", { options: ["full-time", "internship", "leadership", "freelance"] }),
      f("highlights", "Responsibilities & contributions", "tags"),
      f("achievements", "Verified achievements", "pairs", { help: "outcome | evidence" }),
      f("stack", "Technologies", "tags"),
    ],
  },
  education: {
    label: "Education",
    singular: "Education",
    route: "/education",
    fields: [
      f("institution", "Institution", "text", { required: true }),
      f("degree", "Degree / program", "text"),
      f("start", "Start", "date"),
      f("end", "End", "date"),
      f("kind", "Kind", "select", { options: ["degree", "certification", "course", "training"] }),
      f("issuer", "Issuer", "text"),
      f("credentialUrl", "Credential URL", "url"),
      f("courses", "Relevant courses", "tags"),
    ],
  },
  skill: {
    label: "Tech Stack",
    singular: "Technology",
    route: "/tech-stack",
    fields: [
      f("group", "Group", "select", {
        options: ["languages", "frameworks", "databases", "cloud", "distributed", "ai-ml", "tooling"],
        required: true,
      }),
      f("usage", "How I use it", "textarea"),
      f("decisions", "Architectural decisions", "textarea"),
      f("projects", "Used in projects", "refs", { refType: "project" }),
    ],
  },
  opensource: {
    label: "Open Source",
    singular: "Repository",
    route: "/open-source",
    fields: [
      f("repoUrl", "Repository URL", "url", { required: true }),
      f("kind", "Kind", "select", { options: ["repository", "contribution", "library", "tool", "experiment"] }),
      f("language", "Primary language", "text"),
      f("summary", "Summary", "textarea"),
    ],
  },
} as const satisfies Record<string, { label: string; singular: string; route: string; fields: Field[] }>;

export type ContentType = keyof typeof CONTENT_TYPES;
export const CONTENT_TYPE_KEYS = Object.keys(CONTENT_TYPES) as ContentType[];

/** Singleton documents (settings table). */
export const SETTINGS = {
  profile: {
    label: "Profile",
    fields: [
      f("name", "Name", "text", { required: true }),
      f("headline", "Headline", "text"),
      f("location", "Location", "text"),
      f("summary", "Professional summary", "markdown"),
      f("links", "Public links", "pairs", { help: "label | url (no email/phone: no contact section)" }),
      f("languages", "Languages", "pairs", { help: "language | level" }),
      f("resumePdf", "Uploaded CV PDF (optional; generated otherwise)", "url"),
      f("avatar", "Avatar image", "image"),
    ],
  },
  about: {
    label: "About",
    fields: [
      f("intro", "Personal introduction", "markdown"),
      f("identity", "Professional identity", "markdown"),
      f("motivations", "Interests & motivations", "markdown"),
      f("philosophy", "Product development philosophy", "markdown"),
      f("focus", "Current professional focus", "markdown"),
    ],
  },
  now: {
    label: "Now",
    fields: [
      f("building", "Current projects", "markdown"),
      f("learning", "Learning", "markdown"),
      f("researching", "Researching", "markdown"),
      f("interests", "Current interests", "markdown"),
      f("plans", "Upcoming plans", "markdown"),
      f("updated", "Last updated", "date", { required: true }),
    ],
  },
  homepage: {
    label: "Homepage",
    fields: [
      f("tagline", "Tagline", "text"),
      f("welcome", "Welcome terminal lines", "tags"),
      f("story", "'Where it all started.txt' article slug", "text"),
    ],
  },
  desktop: {
    label: "Desktop shortcuts",
    fields: [f("shortcuts", "Desktop shortcuts", "pairs", { help: "label | /path  (order = display order)" })],
  },
  seo: {
    label: "SEO defaults",
    fields: [
      f("siteName", "Site name", "text"),
      f("description", "Default description", "textarea"),
      f("ogImage", "Default OG image", "image"),
      f("twitter", "X handle", "text"),
    ],
  },
} as const satisfies Record<string, { label: string; fields: Field[] }>;
export type SettingsKey = keyof typeof SETTINGS;

// ---------- validation ----------

const slugRe = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const pair = z.object({ label: z.string().max(300), value: z.string().max(2000) });
const httpUrl = z
  .string()
  .max(2000)
  .refine((v) => v === "" || /^https?:\/\//i.test(v) || v.startsWith("/"), "Must be http(s) or site-relative");

function fieldSchema(field: Field): z.ZodType {
  let s: z.ZodType;
  switch (field.kind) {
    case "text":
      s = z.string().trim().max(300);
      break;
    case "textarea":
      s = z.string().max(5000);
      break;
    case "markdown":
      s = z.string().max(200_000);
      break;
    case "url":
    case "image":
      s = httpUrl;
      break;
    case "date":
      s = z.string().regex(/^(\d{4}(-\d{2}(-\d{2})?)?)?$/, "YYYY, YYYY-MM or YYYY-MM-DD");
      break;
    case "select":
      s = z.enum(field.options as unknown as [string, ...string[]]);
      break;
    case "tags":
      s = z.array(z.string().trim().min(1).max(200)).max(100);
      break;
    case "refs":
      s = z.array(z.string().regex(slugRe)).max(50);
      break;
    case "images":
      s = z.array(httpUrl).max(40);
      break;
    case "bool":
      s = z.boolean();
      break;
    case "number":
      s = z.number().finite();
      break;
    case "pairs":
      s = z.array(pair).max(100);
      break;
  }
  return field.required ? s : s.optional().or(z.literal("")).or(z.null()).transform((v) => v ?? undefined);
}

export function dataSchema(fields: readonly Field[]) {
  return z.object(Object.fromEntries(fields.map((fl) => [fl.name, fieldSchema(fl)]))).strip();
}

export const entryInput = z.object({
  type: z.enum(CONTENT_TYPE_KEYS as [ContentType, ...ContentType[]]),
  slug: z.string().regex(slugRe, "lowercase-words-with-dashes").max(80),
  title: z.string().trim().min(1).max(300),
  status: z.enum(STATUSES),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  body: z.string().max(500_000).default(""),
  publishedAt: z.coerce.date().nullable().default(null),
  seo: z
    .object({ title: z.string().max(120).optional(), description: z.string().max(300).optional(), ogImage: httpUrl.optional() })
    .default({}),
  data: z.record(z.string(), z.unknown()),
});
export type EntryInput = z.infer<typeof entryInput>;

/** Full validation: envelope + type-specific data. Throws ZodError. */
export function validateEntry(input: unknown): EntryInput {
  const base = entryInput.parse(input);
  const data = dataSchema(CONTENT_TYPES[base.type].fields).parse(base.data) as Record<string, unknown>;
  return { ...base, data };
}

/** Visible publicly = published and publish date reached (scheduled publishing). */
export function isPublic(e: { status: string; publishedAt: Date | null }, now = new Date()) {
  return e.status === "published" && (!e.publishedAt || e.publishedAt <= now);
}

export function readingMinutes(markdown: string) {
  return Math.max(1, Math.round(markdown.split(/\s+/).filter(Boolean).length / 225));
}
