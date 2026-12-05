import { describe, expect, it } from "vitest";
import { NOT_FOUND_PROJECTS, seedEntries, seedSettings } from "../../src/content/seed";
import { dataSchema, SETTINGS, validateEntry, type SettingsKey } from "../../src/content/types";

describe("seed entries", () => {
  it("every entry passes validateEntry()", () => {
    for (const e of seedEntries) expect(() => validateEntry(e), `${e.type}/${e.slug}`).not.toThrow();
  });

  it("slugs are unique per type", () => {
    const seen = new Set<string>();
    for (const e of seedEntries) {
      const key = `${e.type}/${e.slug}`;
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
  });

  it("projects not found in research are draft with title only", () => {
    for (const slug of NOT_FOUND_PROJECTS) {
      const p = seedEntries.find((e) => e.type === "project" && e.slug === slug);
      expect(p, slug).toBeDefined();
      expect(p!.status).toBe("draft");
      expect(p!.body).toBe("");
      const filled = Object.entries(p!.data).filter(([k, v]) => k !== "projectStatus" && v !== "" && !(Array.isArray(v) && !v.length));
      expect(filled, slug).toEqual([]);
    }
  });

  it("work-context and gokaysari-hosted projects follow the rules", () => {
    const get = (s: string) => seedEntries.find((e) => e.type === "project" && e.slug === s)!;
    expect(get("merchant-intelligence-pipeline").status).toBe("draft");
    for (const s of ["medbook-ai", "match-lens"]) expect(get(s).data.repoUrl ?? "").toBe("");
    expect(JSON.stringify(seedEntries)).not.toMatch(/gokaysari/i);
  });

  it("refs point at seeded entries", () => {
    const projects = new Set(seedEntries.filter((e) => e.type === "project").map((e) => e.slug));
    for (const e of seedEntries.filter((x) => x.type === "skill"))
      for (const r of (e.data.projects as string[]) ?? []) expect(projects.has(r), `${e.slug} → ${r}`).toBe(true);
  });

  it("only the verified XP story article is published; it has no owner placeholders", () => {
    const articles = seedEntries.filter((e) => e.type === "article");
    expect(articles.filter((a) => a.status === "published").map((a) => a.slug)).toEqual([seedSettings.homepage!.story]);
    expect(articles.find((a) => a.status === "published")!.body).not.toMatch(/Owner|✍️/);
    expect(articles.some((a) => a.slug === "where-it-all-started")).toBe(false);
    expect(articles.filter((a) => a.status === "draft")).toHaveLength(6);
  });

  it("homepage welcome lines are the spec's lines", () => {
    expect(seedSettings.homepage!.welcome).toEqual([
      "Card detected.",
      "Initializing personal archive...",
      "Loading projects...",
      "Loading memories...",
      "Welcome to my world.",
    ]);
  });
});

describe("seed settings", () => {
  it("every setting passes its SETTINGS schema", () => {
    for (const [key, data] of Object.entries(seedSettings)) {
      expect(() => dataSchema(SETTINGS[key as SettingsKey].fields).parse(data), key).not.toThrow();
    }
  });
});

describe("privacy", () => {
  it("no seed string contains the CV phone number or email", () => {
    const all = JSON.stringify({ seedEntries, seedSettings });
    expect(all).not.toMatch(/539\s*338|5393384023|\+90/);
    expect(all).not.toMatch(/kadirsmdb|@gmail\.com|mailto:/i);
    expect(all).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  });
});
