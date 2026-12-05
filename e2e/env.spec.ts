import { expect, test } from "@playwright/test";
import { prefs } from "./helpers";

test("XP <-> mac switch flips data-env, persists, keeps URL", async ({ page }) => {
  await prefs(page, { env: "xp", introDone: true });
  await page.goto("/about");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-env", "xp");
  await page.locator(".envswitch__opt--mac").first().click();
  await expect(html).toHaveAttribute("data-env", "mac");
  await page.reload();
  await expect(html).toHaveAttribute("data-env", "mac");
  await page.locator(".envswitch__opt--xp").first().click();
  await expect(html).toHaveAttribute("data-env", "xp");
  expect(new URL(page.url()).pathname).toBe("/about");
});
