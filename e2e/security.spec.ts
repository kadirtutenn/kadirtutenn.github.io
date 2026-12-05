import { expect, test } from "@playwright/test";

test("/admin redirects unauthenticated users", async ({ request }) => {
  const r = await request.get("/admin", { maxRedirects: 0 });
  expect([301, 302, 303, 307, 308]).toContain(r.status());
  expect(r.headers()["location"]).toContain("/admin/login");
});

for (const p of ["/api/admin/export", "/api/admin/import", "/api/admin/preview"]) {
  test(`${p} denies anonymous`, async ({ request }) => {
    const r = await request.get(p, { maxRedirects: 0 });
    expect([301, 302, 303, 307, 308, 401, 403]).toContain(r.status());
  });
}

test("security headers on public pages", async ({ request }) => {
  const h = (await request.get("/about")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
});

test("sign-up is disabled", async ({ request }) => {
  const r = await request.post("/api/auth/sign-up/email", {
    data: { email: "x@example.com", password: "correct-horse-battery", name: "x" },
    headers: { origin: "http://localhost:3202" },
  });
  expect(r.status()).toBeGreaterThanOrEqual(400);
  expect(r.status()).not.toBe(500);
});
