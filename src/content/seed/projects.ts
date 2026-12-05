// Projects + open-source repos. Source: docs/research/projects.md and the Master CV only.
// Rules: published only with status evidence; repos on other accounts (gokaysari) are NOT linked;
// unknown fields stay empty. `projectStatus` is schema-required — on drafts without evidence it is a
// placeholder ("prototype") that the owner must correct before publishing (see docs/MISSING_CONTENT.md).
import type { EntryInput } from "../types";

type P = {
  slug: string;
  title: string;
  status?: "published" | "draft";
  featured?: boolean;
  sortOrder?: number;
  data?: Record<string, unknown>;
};

const project = ({ slug, title, status = "published", featured = false, sortOrder = 50, data = {} }: P): EntryInput => ({
  type: "project",
  slug,
  title,
  status,
  featured,
  sortOrder,
  body: "",
  publishedAt: null,
  seo: {},
  data: { summary: "", projectStatus: "prototype", ...data },
});

/** Not found in any repo or the CV → title only, draft. */
export const NOT_FOUND_PROJECTS = ["playprobe-ai", "valuable-ball", "lead-intelligence-outreach-os"] as const;

export const projectEntries: EntryInput[] = [
  project({
    slug: "howmanybuggingquestion",
    title: "How Many Bugging Questions?",
    featured: true,
    sortOrder: 0,
    data: {
      summary:
        "Takes an idea, website or document and returns up to 25 ranked project-specific questions, a readiness score (0–100) and up to five next actions.",
      projectStatus: "live",
      category: "product",
      productUrl: "https://howmanybuggingquestion.com",
      repoUrl: "https://github.com/kadirtutenn/howmanybuggingquestion",
      solution: [
        "Inputs can be plain text, URLs or PDF/DOCX/TXT documents. The first question is free; the full report is a one-time purchase handled by Polar.",
        "",
        "There is no login: each report lives at an unguessable URL.",
      ].join("\n"),
      architecture: [
        "- Next.js 16 / React 19 app with PostgreSQL (postgres.js) and Zod validation.",
        "- Document parsing with unpdf (PDF) and mammoth (DOCX); report export with pdfmake.",
        "- LLM calls routed through OpenRouter, Vercel AI Gateway or Groq; every report records provider, model and token usage.",
        "- Rate limits: 5 reports per IP per hour plus a global hourly cap.",
        "- Polar webhooks are signature-verified and reconciled idempotently; PII-free purchase/refund events are written to an outbox.",
      ].join("\n"),
      stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Zod", "Polar", "OpenRouter", "Vercel AI Gateway", "Groq", "unpdf", "mammoth", "pdfmake", "Vercel Analytics"],
      metrics: [{ label: "Reports per IP per hour", value: "5 (rate limit)" }],
    },
  }),
  project({
    slug: "medbook-ai",
    title: "MedBook",
    featured: true,
    sortOrder: 1,
    data: {
      summary:
        "Textbook assistant for medicine and dentistry: every answer is a verbatim quote from the user's own textbook, highlighted on the original PDF page.",
      projectStatus: "in-development",
      category: "product",
      solution: [
        "Users upload their textbook PDF and it is indexed. Answers are verbatim quotes that open highlighted on the original page.",
        "",
        "There is no text-generating LLM: when there is no evidence in the book, MedBook abstains.",
      ].join("\n"),
      architecture: [
        "- Source-first retrieval: hybrid search (PostgreSQL full-text + pgvector, fused with RRF) followed by an evidence gate.",
        "- Local models only: e5-small ONNX embeddings, PP-OCRv5 OCR, bge-reranker-v2-m3, and opus-mt-tr-en word-level Turkish→English for Turkish questions.",
        "- Rust (axum) backend with mupdf; background jobs on a PostgreSQL `SKIP LOCKED` queue instead of Redis/Celery.",
        "- React 19 + Vite front end; Playwright tests; deployed with Docker Compose and Caddy.",
        "- Held-out benchmark sets exist for retrieval evaluation.",
      ].join("\n"),
      stack: ["Rust", "axum", "PostgreSQL", "pgvector", "mupdf", "React", "Vite", "three.js", "GSAP", "Playwright", "Docker Compose", "Caddy", "iyzico"],
    },
  }),
  project({
    slug: "intentocracy",
    title: "Intentocracy",
    featured: true,
    sortOrder: 2,
    data: {
      summary:
        "Local-first control plane for coding agents on a Mac: you state the intent, Core picks the agent most likely to succeed and gives it a scoped, expiring mandate.",
      projectStatus: "in-development",
      category: "system",
      productUrl: "https://intentocracy.com",
      repoUrl: "https://github.com/kadirtutenn/intentocracy",
      solution: [
        "“Human intent governs. Agents receive mandates.” Each run happens in a git worktree, is verified locally, and Core records why each decision was made.",
        "",
        "Supported agents: Claude Code, Codex, OpenCode and Antigravity.",
      ].join("\n"),
      architecture: "- Python 3.11 + Rust core.\n- Apache-2.0 licensed.\n- Beta 0.1. The Mac companion app is [Hilren](/projects/hilren).",
      stack: ["Python", "Rust"],
    },
  }),
  project({
    slug: "hilren",
    title: "Hilren",
    sortOrder: 3,
    data: {
      summary: "Mac app for Intentocracy Core, with a notch view and a workspace window.",
      projectStatus: "in-development",
      category: "application",
      repoUrl: "https://github.com/kadirtutenn/hilren",
      architecture: "- Swift 5.9, macOS 14+, DynamicNotchKit.\n- Private beta 0.1; not yet notarized.",
      stack: ["Swift", "DynamicNotchKit"],
    },
  }),
  project({
    slug: "footballobby",
    title: "FootballLobby",
    featured: true,
    sortOrder: 4,
    data: {
      summary: "World Cup 2026 prediction lobbies with staged predictions, idempotent scoring and live leaderboards.",
      projectStatus: "in-development",
      category: "product",
      repoUrl: "https://github.com/kadirtutenn/footballobby",
      solution:
        "Anonymous sign-in, lobby invites, staged predictions and leaderboards. Fixtures and live match state are synced server-side from football-data.org. The wider work also covers evidence-linked match reports, validated football datasets, probability-driven predictions, official result synchronization and explanations.",
      architecture: [
        "- Next.js 16 + TypeScript with Zod validation.",
        "- Supabase for auth, Postgres and row-level security.",
        "- Scoring is idempotent per lobby/user/stage; lobby joins go through an atomic RPC.",
        "- Radix UI, dnd-kit and react-hook-form on the client; deployed on a VPS behind nginx.",
      ].join("\n"),
      stack: ["Next.js", "TypeScript", "Zod", "Supabase", "Radix UI", "dnd-kit", "react-hook-form", "nginx"],
    },
  }),
  project({
    slug: "wwtm",
    title: "Why Watch This Match",
    sortOrder: 5,
    data: {
      summary:
        "English-first football content channel (mainly on X) explaining before kickoff why a match is worth watching. Explicitly not prediction or betting.",
      projectStatus: "in-development",
      category: "product",
      repoUrl: "https://github.com/kadirtutenn/WWTM",
      solution:
        "Each brief covers stakes, rivalries, tactics, players, culture and a watchability score.",
      architecture:
        "A Python CLI content desk: fixture ranking, fact validation, structured briefs, visual-story packages, short-video metadata and reviewed, browser-assisted publication.",
      stack: ["Python", "Streamlit", "pandas", "imageio", "ffmpeg", "Playwright", "Codex"],
    },
  }),
  project({
    slug: "growth-os",
    title: "Growth OS",
    sortOrder: 6,
    data: {
      summary:
        "Local-first marketing-operations workspace where a lead agent plans, assigns and reviews work for a persistent roster of agents.",
      projectStatus: "in-development",
      category: "system",
      solution:
        "Multi-project workspace with goal-driven tasks, audit history, a model router with token budgets, a project-scoped CRM (companies, contacts, leads, opportunities, interactions, suppression, dedupe, provenance) and a marketing skill registry. Real-world steps wait until proof is recorded.",
      architecture: [
        "- Orchestrates CLI agents (Codex, Claude Code, Gemini CLI, OpenCode) and Ollama models.",
        "- Gmail send-only OAuth with encrypted tokens.",
        "- Pulls purchase/refund events from How Many Bugging Questions?.",
        "- Python 3.11 / FastAPI / SQLAlchemy backend, Temporal workflows, Redis; Next.js 15 front end; native macOS app; MCP.",
        "- Runs locally (no public repository).",
      ].join("\n"),
      stack: ["Python", "FastAPI", "SQLAlchemy", "SQLite", "PostgreSQL", "Temporal", "Redis", "Next.js", "React", "Tailwind CSS", "Docker Compose", "MCP", "Ollama"],
    },
  }),
  project({
    slug: "orlo",
    title: "Hindsight",
    sortOrder: 7,
    data: {
      summary:
        "iOS app that captures shared links and files, understands them on-device and answers questions about what you saved, with sources.",
      projectStatus: "in-development",
      category: "application",
      repoUrl: "https://github.com/kadirtutenn/orlo",
      solution:
        "No account and no server. A Share Extension inbox, on-device search and classification, answers via Apple Foundation Models (Pro), optional iCloud sync, and a one-time StoreKit Pro purchase.",
      architecture: "- Swift / SwiftUI (codename Orlo).\n- Submission-ready; awaiting Apple Developer Program membership.",
      stack: ["Swift", "SwiftUI", "StoreKit"],
    },
  }),
  project({
    slug: "avukatech",
    title: "Avukatech",
    sortOrder: 8,
    data: {
      summary:
        "Legal-tech workspace: Avukasa for email tracking and template-based document generation, Avudosya for lawyer–client file sharing and case tracking.",
      projectStatus: "in-development",
      category: "product",
      repoUrl: "https://github.com/kadirtutenn/avukatech",
      solution:
        "Avukasa centralizes email tracking, automatic document generation from templates, template management and shared data. Avudosya handles lawyer–client file sharing and case tracking.",
      architecture: [
        "- Role-based access control and extensible service layers, prepared for AI-assisted automation.",
        "- The CV describes a FastAPI + PostgreSQL service layer; the current repository uses Next.js 16, React 19, a Go backend, S3, Supabase and Docker.",
      ].join("\n"),
      responsibilities: "Founder and developer.",
      stack: ["FastAPI", "PostgreSQL", "Next.js", "React", "Go", "AWS S3", "Supabase", "Docker"],
    },
  }),
  project({
    slug: "miru",
    title: "Miru",
    sortOrder: 9,
    data: {
      summary: "Guest-first mobile virtual try-on.",
      projectStatus: "in-development",
      category: "application",
      repoUrl: "https://github.com/kadirtutenn/miru",
      architecture: [
        "- Go control plane and realtime gateway.",
        "- Postgres/Supabase ledger with wallet-based billing.",
        "- Python garment worker; Decart adapter.",
        "- Expo / React Native client.",
        "- Not production-ready yet (per the README).",
      ].join("\n"),
      stack: ["Go", "PostgreSQL", "Supabase", "Python", "Expo", "React Native"],
    },
  }),
  project({
    slug: "match-lens",
    title: "Match Lens",
    sortOrder: 10,
    data: {
      summary:
        "Hackathon prototype: a deterministic replay of a synthetic match computes every number, and Analyst / Editor / Storyteller agents explain moments with cited evidence.",
      projectStatus: "prototype",
      category: "experiment",
      solution:
        "Built for the Premier League “Inside the Game” Developer Hackathon. Uses synthetic data only; nothing is deployed. Not an official Microsoft or Premier League product.",
      stack: ["Python", "FastAPI", "MCP"],
    },
  }),
  project({
    slug: "brain-os",
    title: "Brain OS",
    sortOrder: 11,
    data: {
      summary: "Local-first agent memory and control architecture.",
      projectStatus: "research",
      category: "research",
      solution:
        "Progressive retrieval, structured memory, evidence-based completion checks, multi-agent coordination, and approval gates for consequential actions.",
      stack: ["MCP", "Codex"],
    },
  }),
  // ---------- drafts ----------
  project({
    slug: "kendi-hikayeni-yarat",
    title: "Kendi Hikayeni Yarat",
    status: "draft",
    data: {
      summary: "Turkish platform for creating personalized children's stories with AI help (kendihikayeniyarat.com).",
      category: "product",
      solution:
        "Structured prompts, dynamic user context, generation and review workflows, APIs and content storage.",
      architecture:
        "- The CV lists FastAPI, Firebase and LLM APIs; the repository (kitapp) uses Next.js, Firebase, Stripe/PayTR and UploadThing.",
      responsibilities: "Founder and developer.",
      stack: ["FastAPI", "Firebase", "LLM APIs", "Next.js"],
    },
  }),
  project({
    slug: "merchant-intelligence-pipeline",
    title: "Merchant Intelligence Pipeline",
    status: "draft", // work context — owner must approve before publishing
    data: {
      summary: "Scheduled web-collection and analytics workflows for merchant KPIs.",
      category: "system",
      solution: "Validation, retry, deduplication, caching, monitoring and downstream reporting structures.",
      stack: ["Python", "Celery", "Redis", "PostgreSQL"],
    },
  }),
  project({
    slug: "mossbound",
    title: "Mossbound",
    status: "draft", // in CV, but no status evidence
    data: {
      summary: "Mobile-first web game.",
      category: "personal",
      solution:
        "Deterministic combat and progression, data-driven units and upgrades, boss phases, versioned saves, player-visible feedback and browser-based product QA.",
      stack: ["TypeScript", "React"],
    },
  }),
  project({ slug: "playprobe-ai", title: "PlayProbe AI", status: "draft" }),
  project({ slug: "valuable-ball", title: "Valuable Ball", status: "draft" }),
  project({ slug: "lead-intelligence-outreach-os", title: "Lead Intelligence & Outreach OS", status: "draft" }),
];

// Open source: repos under github.com/kadirtutenn named in research. Visibility can't be verified
// offline → draft, except intentocracy (license file + public site).
const repo = (slug: string, title: string, language: string, summary: string, status: "published" | "draft" = "draft"): EntryInput => ({
  type: "opensource",
  slug,
  title,
  status,
  featured: false,
  sortOrder: 0,
  body: "",
  publishedAt: null,
  seo: {},
  data: { repoUrl: `https://github.com/kadirtutenn/${title}`, kind: "repository", language, summary },
});

export const openSourceEntries: EntryInput[] = [
  repo("intentocracy", "intentocracy", "Python, Rust", "Local-first control plane for coding agents on a Mac. Apache-2.0.", "published"),
  repo("howmanybuggingquestion", "howmanybuggingquestion", "TypeScript", "Ranked project-specific questions and a readiness score for an idea, website or document."),
  repo("footballobby", "footballobby", "TypeScript", "World Cup 2026 prediction lobbies."),
  repo("wwtm", "WWTM", "Python", "Content desk for the Why Watch This Match football channel."),
  repo("orlo", "orlo", "Swift", "Hindsight iOS app."),
  repo("avukatech", "avukatech", "", "Legal-tech workspace."),
  repo("hilren", "hilren", "Swift", "Mac app for Intentocracy Core."),
  repo("kitapp", "kitapp", "", "Personalized children's stories platform."),
  repo("miru", "miru", "", "Guest-first mobile virtual try-on."),
];
