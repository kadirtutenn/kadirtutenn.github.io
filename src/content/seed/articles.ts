// Articles + interests. Only verified, non-personal content is published; the owner's personal
// story and the editorial ideas from the spec stay as owner to-dos (docs/MISSING_CONTENT.md).
import type { EntryInput } from "../types";

/** Slug opened by the "Where it all started.txt" desktop shortcut (homepage.story). */
export const STORY_SLUG = "my-first-computer-ran-windows-xp";

// Verified Windows XP history only. The personal part is an owner to-do, not placeholder text.
const XP_BODY = `Windows XP was my first operating system. Before the personal part of this story is written, here is why the system itself mattered.

## Why Windows XP mattered

Windows XP was released to the general public on **October 25, 2001**. It was the first consumer version of Windows built on the **Windows NT kernel** (NT 5.1), replacing the Windows 9x/ME line at home with the architecture that businesses had been running. That brought protected memory, a more stable driver model and multi-user accounts to ordinary home PCs.

XP also introduced the **Luna** visual style: the blue taskbar, the green Start button and rounded, colourful window title bars that defined how a PC looked for most of the 2000s.

## Security becomes the priority

**Service Pack 2** (2004) shifted the focus to security: it turned the Windows Firewall on by default and added the Security Center, a response to the worm outbreaks of the period.

## A long goodbye

Microsoft ended **extended support on April 8, 2014**, more than twelve years after release, which is part of why XP stayed on so many machines for so long.
`;

const ROUTER_BODY = `Most LLM apps start with one model and one prompt. Then the bills arrive, latency spikes on simple questions, and a hard question gets a weak answer. The fix is rarely a better model. It is a **router**: a small piece of code that decides which model handles which request.

## The idea

Send easy requests to a cheap, fast model. Send hard ones to a strong, slow one. Fall back when something fails. That is the whole pattern.

\`\`\`ts
type Route = { model: string; maxTokens: number };

const routes: Record<"easy" | "hard", Route> = {
  easy: { model: "small-fast-model", maxTokens: 512 },
  hard: { model: "large-model", maxTokens: 4096 },
};

function classify(prompt: string): "easy" | "hard" {
  const long = prompt.length > 1500;
  const needsReasoning = /\\b(prove|plan|compare|debug|why)\\b/i.test(prompt);
  return long || needsReasoning ? "hard" : "easy";
}

async function answer(prompt: string) {
  const route = routes[classify(prompt)];
  try {
    return await call(route.model, prompt, route.maxTokens);
  } catch {
    return call(routes.hard.model, prompt, routes.hard.maxTokens); // fallback
  }
}
\`\`\`

A keyword check is a crude classifier, and that is fine for a first version. It is cheap, predictable and easy to debug.

## What a router buys you

- **Cost:** most traffic is easy. Paying large-model prices for it is waste.
- **Latency:** small models answer faster, so the common path feels instant.
- **Resilience:** one provider having a bad hour should not take your product down.
- **Control:** a token budget per route turns a surprise invoice into a number you chose.

## Where it gets harder

- **Classification errors:** a hard question routed as easy gives a confident wrong answer. Log the route next to the outcome and review the misses.
- **Evaluation:** you can only tune a router if you can score answers. Keep a small test set and re-run it when you change a rule.
- **Drift:** models change and prices change. Keep routes in config, not scattered through the code.

## Start small

Begin with two routes and one fallback. Record the model, token usage and latency of every call. Only when that data shows a clear pattern is it worth replacing the keyword check with a learned classifier or a small model that triages requests. Until then, a router is just an \`if\`, and that is the point.
`;

const article = (slug: string, title: string, category: string, excerpt = "", body = ""): EntryInput => ({
  type: "article",
  slug,
  title,
  status: "draft",
  featured: false,
  sortOrder: 0,
  body,
  publishedAt: null,
  seo: {},
  data: { excerpt, category, tags: [] },
});

// Editorial ideas from the spec: drafts with a one-line owner note, never generated prose.
const idea = (slug: string, title: string, category: string) =>
  article(slug, title, category, "", "Owner note: editorial idea from the site brief — write this article before publishing.");

export const articleEntries: EntryInput[] = [
  {
    ...article(
      STORY_SLUG,
      "My First Computer Ran Windows XP",
      "Technology History",
      "Why Windows XP mattered: the NT kernel at home, the Luna look, Service Pack 2 and a support life of more than twelve years.",
      XP_BODY,
    ),
    status: "published",
    featured: true,
    publishedAt: new Date("2026-12-05T00:00:00Z"),
    data: {
      excerpt: "Why Windows XP mattered: the NT kernel at home, the Luna look, Service Pack 2 and a support life of more than twelve years.",
      category: "Technology History",
      tags: ["Windows XP", "Operating Systems"],
    },
  },
  {
    ...article(
      "router-is-all-you-need",
      "Router Is All You Need",
      "Artificial Intelligence",
      "A simple model router in a few lines: cheap model for easy requests, strong model for hard ones, a fallback for failures.",
      ROUTER_BODY,
    ),
    status: "published",
    publishedAt: new Date("2026-12-05T00:00:00Z"),
    data: {
      excerpt: "A simple model router in a few lines: cheap model for easy requests, strong model for hard ones, a fallback for failures.",
      category: "Artificial Intelligence",
      tags: ["LLM", "Routing", "Cost"],
    },
  },
  idea("why-im-building-my-own-medical-nlp-engine", "Why I'm Building My Own Medical NLP Engine", "AI Research"),
  idea("we-built-products-nobody-bought", "We Built Products Nobody Bought. Here's What Went Wrong.", "Entrepreneurship"),
  idea("engineering-high-throughput-scraping-systems", "Engineering High-Throughput Scraping Systems", "System Architecture"),
  idea("building-autonomous-ai-systems", "Building Autonomous AI Systems", "Artificial Intelligence"),
  idea("small-language-models-and-their-potential", "Small Language Models and Their Potential", "AI Research"),
  idea("the-hidden-cost-of-building-with-ai", "The Hidden Cost of Building with AI", "Software Engineering"),
];

const interest = (title: string, sortOrder: number): EntryInput => ({
  type: "interest",
  slug: title.toLowerCase().replace(/\s+/g, "-"),
  title,
  status: "published",
  featured: false,
  sortOrder,
  body: "",
  publishedAt: null,
  seo: {},
  data: { description: "", items: [] },
});

export const interestEntries: EntryInput[] = ["Football", "Technology", "Artificial Intelligence", "Product Design", "Entrepreneurship"].map(interest);
