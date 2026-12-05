import { expect, test } from "@playwright/test";
import { prefs } from "./helpers";

const skip = (p: import("@playwright/test").Page) => p.getByRole("button", { name: /skip intro/i });

test("fresh visit shows intro; skip reaches desktop", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-intro", "pending");
  await expect(skip(page)).toBeVisible();
  await skip(page).click(); // may land before hydration: the inline bootstrap handles it
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
  await expect(skip(page)).toHaveCount(0);
});

test("direct link never shows intro", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".app-window")).toBeVisible();
  await expect(skip(page)).toBeHidden();
});

test("reduced motion: intro can still be skipped", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
  await page.waitForLoadState("networkidle"); // wait for hydration
  await skip(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
});

for (const env of ["xp", "mac"]) {
  test(`${env}: mouse drag of the card into the reader and release is accepted`, async ({ page }) => {
    await prefs(page, { env });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const card = await page.locator(".card").boundingBox();
    const reader = await page.locator(".reader-hit").boundingBox();
    if (!card || !reader) throw new Error("scene not laid out");
    const sx = card.x + card.width / 2;
    const sy = card.y + card.height / 2;
    // drop with the card centre over the middle of the reader slot, then release
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx - 40, sy - 90, { steps: 8 });
    await page.mouse.move(reader.x + reader.width * 0.45, reader.y + reader.height * 0.6, { steps: 20 });
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect(page.locator(".intro")).not.toHaveAttribute("data-phase", "idle", { timeout: 3000 });
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done", { timeout: 20_000 });
  });
}
