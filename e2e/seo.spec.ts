import { expect, test } from "@playwright/test";

test("sitemap.xml", async ({ request }) => {
  const r = await request.get("/sitemap.xml");
  expect(r.status()).toBe(200);
  const t = await r.text();
  expect(t).toContain("<urlset");
  expect(t).toContain("<loc>");
});

test("robots.txt", async ({ request }) => {
  const r = await request.get("/robots.txt");
  expect(r.status()).toBe(200);
  expect(await r.text()).toMatch(/User-agent:/i);
});

test("rss.xml", async ({ request }) => {
  const r = await request.get("/rss.xml");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toMatch(/xml/);
  expect(await r.text()).toMatch(/<rss|<feed/);
});

test("resume.pdf", async ({ request }) => {
  const r = await request.get("/resume.pdf");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toContain("application/pdf");
  expect((await r.body()).subarray(0, 4).toString()).toBe("%PDF");
});
