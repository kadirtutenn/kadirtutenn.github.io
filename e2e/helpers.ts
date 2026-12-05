import type { Page } from "@playwright/test";

/** Seed pf-prefs once per context (not on reload, so persistence stays testable). */
export const prefs = (page: Page, state: Record<string, unknown>) =>
  page.addInitScript((s) => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("pf-prefs", JSON.stringify({ state: s, version: 0 }));
    }
  }, state);
