import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/content/queries", () => ({ listEntries: async () => [], str: (v: unknown) => (typeof v === "string" ? v : ""), arr: (v: unknown) => (Array.isArray(v) ? v : []) }));
import sitemap from "../../src/app/sitemap";
import { breadcrumbJsonLd, pageMetadata, personJsonLd, serializeJsonLd } from "../../src/lib/seo";
import { isBot, parseTrack, rateLimited, referrerHost, visitorHash } from "../../src/marketing/track";
import { withUtm } from "../../src/marketing/utm";
import { tagged } from "../../src/components/content/Page";

describe("seo helpers", () => {
  it("pageMetadata sets canonical and article fields", () => {
    const m = pageMetadata({ title: "T", path: "/journal/x", type: "article", tags: ["a"] });
    expect(m.alternates?.canonical).toMatch(/\/journal\/x$/);
    expect((m.openGraph as { type: string }).type).toBe("article");
  });
  it("breadcrumb positions are 1-based absolute", () => {
    const j = breadcrumbJsonLd([{ name: "A", path: "/a" }, { name: "B", path: "/a/b" }]) as { itemListElement: { position: number; item: string }[] };
    expect(j.itemListElement.map((x) => x.position)).toEqual([1, 2]);
    expect(j.itemListElement[1].item).toMatch(/^https?:\/\/.+\/a\/b$/);
  });
  it("person JSON-LD keeps only http links", () => {
    const p = personJsonLd({ name: "N", links: [{ label: "x", value: "javascript:1" }, { label: "g", value: "https://g.com" }] }) as { sameAs: string[] };
    expect(p.sameAs).toEqual(["https://g.com"]);
  });
  it("serializeJsonLd cannot close the script tag", () => {
    expect(serializeJsonLd({ a: "</script><b>" })).not.toContain("<");
  });
  it("outbound links get UTM", () => {
    expect(tagged("https://ex.com/p?x=1")).toContain("utm_source=");
    expect(tagged("not a url")).toBe("not a url");
    expect(withUtm("https://a.com", { source: "s" })).toBe("https://a.com/?utm_source=s");
  });
});

describe("sitemap", () => {
  it("includes all static public routes", async () => {
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    for (const p of ["/", "/about", "/resume", "/experience", "/education", "/tech-stack", "/projects", "/open-source", "/journal", "/lab", "/ideas", "/bookmarks", "/now", "/places", "/interests", "/resume.pdf"])
      expect(urls).toContain(p);
  });
});

describe("track endpoint primitives", () => {
  const ok = { kind: "pageview", path: "/about" };
  it("accepts valid payload with defaults", () => expect(parseTrack(JSON.stringify(ok))).toMatchObject({ kind: "pageview", target: "", utm_source: "" }));
  it("rejects bad kind, bad path, extra keys, non-JSON, oversize", () => {
    for (const raw of [{ ...ok, kind: "x" }, { ...ok, path: "about" }, { ...ok, ip: "1.1.1.1" }])
      expect(parseTrack(JSON.stringify(raw))).toBeNull();
    expect(parseTrack("nope")).toBeNull();
    expect(parseTrack(JSON.stringify({ ...ok, target: "a".repeat(3000) }))).toBeNull();
  });
  it("filters bots", () => {
    expect(isBot("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe(true);
    expect(isBot(null)).toBe(true);
    expect(isBot("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15")).toBe(false);
  });
  it("visitor hash rotates daily and hides inputs", () => {
    const a = visitorHash("1.2.3.4", "ua", "s", new Date("2026-01-01"));
    expect(a).toMatch(/^[0-9a-f]{16}$/);
    expect(a).toBe(visitorHash("1.2.3.4", "ua", "s", new Date("2026-01-01T23:00:00Z")));
    expect(a).not.toBe(visitorHash("1.2.3.4", "ua", "s", new Date("2026-01-02")));
  });
  it("referrer keeps host only; rate limit trips at 60/min", () => {
    expect(referrerHost("https://www.google.com/search?q=x", "me.com")).toBe("google.com");
    expect(referrerHost("https://me.com/a", "me.com")).toBe("");
    const t = Date.now();
    let blocked = false;
    for (let i = 0; i < 70; i++) blocked = rateLimited("v-test", t) || blocked;
    expect(blocked).toBe(true);
  });
});
