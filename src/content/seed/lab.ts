import type { EntryInput } from "../types";

const BODY = `A hypothesis I want to test, not a result.

## Question
Can a rule-based router that sends short, simple prompts to a small model and long or reasoning-heavy prompts to a large model cut cost and latency without a visible drop in answer quality?

## Setup (planned)
- Two routes (small, large) and a fallback to the large model on error.
- A fixed set of 50–100 prompts, labelled easy or hard by hand.
- Metrics per call: route taken, tokens, latency, and a pass/fail score against a reference answer.

## What would count as success
- Most easy prompts stay on the small model.
- Hard prompts routed as easy (the dangerous error) are rare and reviewed one by one.
- Total token cost drops compared with sending everything to the large model.

No numbers yet. Results will be added here only after the run, with the setup that produced them. See the journal post "Router Is All You Need".
`;

export const labEntries: EntryInput[] = [
  {
    type: "lab",
    slug: "simple-model-router",
    title: "Simple Model Router: Cost vs Quality",
    status: "published",
    featured: false,
    sortOrder: 0,
    body: BODY,
    publishedAt: new Date("2026-12-05T00:00:00Z"),
    seo: {},
    data: {
      summary: "A rule-based router that sends easy prompts to a small model and hard ones to a large model. Planned experiment, no results yet.",
      kind: "experiment",
      evidence: "hypothesis",
      results: [],
      relatedProjects: [],
    },
  },
];
