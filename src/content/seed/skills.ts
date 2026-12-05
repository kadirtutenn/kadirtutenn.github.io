// Tech stack: every technology from the CV "Technical Skills" section (+ Rust and Swift, verified in
// project repos). `usage` only restates CV/research facts; `projects` only where research confirms the stack.
import { slugify, type EntryInput } from "../types";

type Group = "languages" | "frameworks" | "databases" | "cloud" | "distributed" | "ai-ml" | "tooling";
type S = [title: string, usage?: string, projects?: string[], decisions?: string];

const UD = "Usersdot";
const GROUPS: Record<Group, S[]> = {
  languages: [
    ["Python", `Services and data workflows at ${UD}; backend features at Carla Car; forecasting workflows at Kordsa.`, ["growth-os", "wwtm", "intentocracy", "match-lens", "miru", "merchant-intelligence-pipeline"]],
    ["TypeScript", `Services at ${UD} and full-stack product work.`, ["howmanybuggingquestion", "footballobby", "mossbound"]],
    ["JavaScript"],
    ["Kotlin", "Backend features and internal tools at Carla Car."],
    ["SQL"],
    ["Rust", "", ["medbook-ai", "intentocracy"], "MedBook's backend is Rust (axum); Intentocracy has a Rust core."],
    ["Swift", "", ["orlo", "hilren"]],
    ["HTML"],
    ["CSS"],
  ],
  frameworks: [
    ["FastAPI", `Asynchronous services at ${UD} alongside RabbitMQ, NATS, Redis and PostgreSQL.`, ["kendi-hikayeni-yarat", "avukatech", "match-lens", "growth-os"]],
    ["Django", "Basic."],
    ["REST APIs"],
    ["React", "", ["howmanybuggingquestion", "medbook-ai", "growth-os", "avukatech", "mossbound"]],
    ["Next.js", "", ["howmanybuggingquestion", "footballobby", "growth-os", "avukatech", "kendi-hikayeni-yarat"]],
    ["Vue.js", "Maintained a Vue.js application at Carla Car."],
    ["Zod", "", ["howmanybuggingquestion", "footballobby"]],
  ],
  databases: [
    ["PostgreSQL", `Asynchronous services at ${UD}.`, ["howmanybuggingquestion", "medbook-ai", "growth-os", "miru", "avukatech"], "MedBook uses PostgreSQL for full-text search, pgvector and a SKIP LOCKED job queue instead of Redis/Celery."],
    ["MySQL", "Backend features at Carla Car."],
    ["Redis", `Asynchronous services at ${UD}.`, ["growth-os", "merchant-intelligence-pipeline"]],
    ["Firebase", "", ["kendi-hikayeni-yarat"]],
    ["Supabase", "", ["footballobby", "avukatech", "miru"], "FootballLobby relies on Supabase auth, Postgres and row-level security."],
  ],
  distributed: [
    ["Celery", "", ["merchant-intelligence-pipeline"]],
    ["RabbitMQ", `Asynchronous services at ${UD}, separating collection, processing, coordination and delivery workloads.`],
    ["NATS", `Asynchronous services at ${UD}.`],
    ["Scheduled jobs", `Scheduling and automated recovery in web data collection workflows at ${UD}.`],
    ["Web scraping pipelines", `Large-scale web data collection with proxy handling, validation, retry, deduplication and caching at ${UD}.`],
  ],
  "ai-ml": [
    ["LLM APIs", "", ["howmanybuggingquestion", "kendi-hikayeni-yarat"]],
    ["RAG", `LLM retrieval in research and operational workflows at ${UD}.`],
    ["AI agents", `Agent orchestration with human-review gates at ${UD}.`, ["intentocracy", "growth-os", "match-lens", "brain-os"]],
    ["MCP", `MCP integrations at ${UD}.`, ["growth-os", "match-lens", "brain-os"]],
    ["Tool calling", `Applied at ${UD}.`],
    ["Structured outputs", `Applied at ${UD}.`],
    ["Prompt and context engineering"],
    ["Pandas", "Forecasting and preprocessing workflows at Kordsa.", ["wwtm"]],
    ["NumPy", "Forecasting and preprocessing workflows at Kordsa."],
    ["scikit-learn", "Time-series forecasting and model evaluation at Kordsa."],
    ["Forecasting", "Time-series forecasting at Kordsa."],
    ["Feature engineering", "Feature-engineering workflows at Kordsa."],
  ],
  cloud: [
    ["Azure", `Operating containerized Azure services at ${UD}.`],
    ["AWS"],
    ["AWS S3", "", ["avukatech"]],
    ["Docker", "", ["medbook-ai", "growth-os", "avukatech"]],
    ["Linux"],
    ["CI/CD", `CI/CD for services at ${UD}.`],
  ],
  tooling: [
    ["Git"],
    ["Grafana", `Dashboards for production services at ${UD}.`],
    ["Logging and alerting", `Production logging and alerting at ${UD}.`],
    ["Playwright", "", ["medbook-ai", "wwtm"]],
    ["Browser QA", "", ["mossbound"]],
    ["Responsive UI"],
  ],
};

export const skillEntries: EntryInput[] = Object.entries(GROUPS).flatMap(([group, items]) =>
  items.map(([title, usage = "", projects = [], decisions = ""], i) => ({
    type: "skill" as const,
    slug: slugify(title),
    title,
    status: "published" as const,
    featured: false,
    sortOrder: i,
    body: "",
    publishedAt: null,
    seo: {},
    data: { group, usage, decisions, projects },
  })),
);
