import { expect, test } from "@playwright/test";
import { prefs } from "./helpers";

// Dynamic slugs come from src/content/seed (lab/places have no seed entries -> list pages only).
const routes = [
  "/about", "/resume", "/experience", "/education", "/tech-stack", "/projects", "/projects/howmanybuggingquestion",
  "/open-source", "/journal", "/journal/my-first-computer-ran-windows-xp", "/journal/category/technology-history",
  "/journal/tag/windows-xp", "/lab", "/ideas", "/bookmarks", "/now", "/places", "/interests",
];


for (const path of routes) {
  test(`smoke ${path}`, async ({ page }) => {
    await prefs(page, { env: "xp", introDone: true });
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator(".app-window")).toHaveCount(1);
    expect(await page.title()).not.toBe("");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await page.waitForLoadState("load");
    await page.waitForTimeout(1000); // let late client errors surface (no networkidle: map tiles keep /places busy)
    expect(errors).toEqual([]);
  });
}
