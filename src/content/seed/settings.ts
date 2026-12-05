// Settings seed. Sources: Master CV + docs/research/projects.md. No phone/email (no contact section).
import type { SettingsKey } from "../types";
import { STORY_SLUG } from "./articles";

const CV_SUMMARY =
  "Software engineer with experience across backend and full-stack development, data engineering, AI-assisted products, production monitoring, and game-product research. Builds Python and TypeScript services, asynchronous data workflows, REST APIs, internal tools, and cloud-delivered features. Experienced with distributed messaging, web data collection, validation, observability, LLM applications, and translating operational problems into maintainable software.";

export const seedSettings: Partial<Record<SettingsKey, Record<string, unknown>>> = {
  profile: {
    name: "Abdulkadir Tüten",
    headline: "Software Engineer — Backend, Data and AI Systems",
    location: "Istanbul, Türkiye",
    summary: CV_SUMMARY,
    links: [
      { label: "LinkedIn", value: "https://www.linkedin.com/in/abdulkadirtuten/" },
      { label: "GitHub", value: "https://github.com/kadirtutenn" },
    ],
    languages: [], // owner: add via /admin (not stated in CV)
  },
  about: {
    intro: "", // owner
    identity:
      "Software engineer working across backend and full-stack development, data engineering, AI-assisted products, production monitoring and game-product research.",
    motivations: "", // owner
    philosophy: "", // owner
    focus:
      "Backend, data and AI systems: Python and TypeScript services, asynchronous data workflows, REST APIs, distributed messaging, web data collection, validation, observability and LLM applications.",
  },
  now: {
    building: [
      "- **[How Many Bugging Questions?](/projects/howmanybuggingquestion)** — live.",
      "- **[MedBook](/projects/medbook-ai)** — in development.",
      "- **[Intentocracy](/projects/intentocracy)** and its Mac app **[Hilren](/projects/hilren)** — beta 0.1.",
    ].join("\n"),
    learning: "",
    researching: "",
    interests: "",
    plans: "",
    updated: "2026-12-04",
  },
  homepage: {
    tagline: "",
    // Exact lines from docs/SPEC.md §2. The blank line before the last one can't be stored: the `tags`
    // field rejects empty strings (types.ts), so the intro renders that gap itself.
    welcome: ["Card detected.", "Initializing personal archive...", "Loading projects...", "Loading memories...", "Welcome to my world."],
    story: STORY_SLUG,
  },
  desktop: { shortcuts: [] }, // empty = all APPS
  seo: { siteName: "Abdulkadir Tüten", description: CV_SUMMARY.split(". ")[0] + "." },
};
