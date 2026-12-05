import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  use: { baseURL: "http://localhost:3202", ...devices["Desktop Chrome"] },
  projects: [{ name: "chromium" }],
  webServer: { command: "npx next dev -p 3202", url: "http://localhost:3202/about", reuseExistingServer: false, timeout: 180_000 },
});
