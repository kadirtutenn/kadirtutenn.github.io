// Experience, leadership, education, certification — all from the Master CV.
import type { EntryInput } from "../types";

type Data = Record<string, unknown>;
const pub = (type: EntryInput["type"], slug: string, title: string, data: Data, sortOrder = 0): EntryInput => ({
  type,
  slug,
  title,
  status: "published",
  featured: false,
  sortOrder,
  body: "",
  publishedAt: null,
  seo: {},
  data,
});

export const careerEntries: EntryInput[] = [
  pub("experience", "usersdot-software-engineer", "Software Engineer", {
    company: "Usersdot",
    location: "Istanbul, Türkiye",
    start: "2023-09",
    end: "",
    kind: "full-time",
    highlights: [
      "Build and maintain Python and TypeScript services for real-time data tracking, monitoring, analytics, and operational product workflows.",
      "Design large-scale web data collection and API-integration workflows with proxy handling, validation, retry, deduplication, caching, scheduling, and automated recovery.",
      "Develop asynchronous services with FastAPI, RabbitMQ, NATS, Redis, and PostgreSQL, separating collection, processing, coordination, and delivery workloads.",
      "Apply LLM retrieval, structured outputs, tool calling, MCP integrations, agent orchestration, and human-review gates to research and operational workflows.",
      "Operate containerized Azure services with Grafana dashboards, logging, alerting, CI/CD, production debugging, and system-stabilization work.",
    ],
    stack: ["Python", "TypeScript", "FastAPI", "RabbitMQ", "NATS", "Redis", "PostgreSQL", "MCP", "Azure", "Grafana", "CI/CD"],
  }, 0),
  pub("experience", "carla-car-full-stack-intern", "Full-Stack Developer Intern", {
    company: "Carla Car",
    location: "Istanbul, Türkiye",
    start: "2023-07",
    end: "2023-08",
    kind: "internship",
    highlights: [
      "Developed Kotlin, Python, and MySQL backend features, internal tools, and service integrations supporting multi-country operations and customer-support workflows.",
      "Maintained a Vue.js application and improved query consistency, data validation, retry handling, exception handling, and service reliability.",
    ],
    stack: ["Kotlin", "Python", "MySQL", "Vue.js"],
  }, 1),
  pub("experience", "hero-games-game-designer-intern", "Game Designer Intern", {
    company: "Hero Games",
    location: "Istanbul, Türkiye",
    start: "2023-03",
    end: "2023-06",
    kind: "internship",
    highlights: [
      "Evaluated more than 500 mobile games to identify gameplay patterns, market opportunities, user-experience signals, and concepts for new titles.",
      "Playtested products and presented weekly concepts informed by mechanics, progression, player behavior, competitor analysis, and mobile-market observations.",
    ],
    achievements: [{ label: "Mobile games evaluated", value: "500+ (CV)" }],
    stack: [],
  }, 2),
  pub("experience", "kordsa-data-engineer-intern", "Data Engineer Intern", {
    company: "Kordsa",
    location: "Istanbul, Türkiye",
    start: "2022-10",
    end: "2023-05",
    kind: "internship",
    highlights: [
      "Built time-series forecasting, preprocessing, feature-engineering, model-evaluation, validation, and reporting workflows with Python, Pandas, NumPy, and scikit-learn.",
      "Automated recurring engineering reports and collaborated with engineering teams to prepare data workflows for operational use.",
    ],
    stack: ["Python", "Pandas", "NumPy", "scikit-learn"],
  }, 3),
  pub("experience", "teknosa-information-security-intern", "Information Security Intern", {
    company: "Teknosa",
    location: "Istanbul, Türkiye",
    start: "2022-07",
    end: "2022-09",
    kind: "internship",
    highlights: [
      "Prepared Windows 11 system-hardening documentation aligned with enterprise security standards and documented vulnerability-assessment remediation steps.",
      "Supported security compliance through policy implementation and internal best practices.",
    ],
    stack: [],
  }, 4),
  // Leadership (CV gives no dates → start left empty).
  pub("experience", "itu-ai-club-chairman", "Chairman", {
    company: "ITU AI Student Club",
    location: "Istanbul Technical University",
    start: "",
    kind: "leadership",
    highlights: ["Grew membership from 50 to 250 and led four major AI events, including ITU AI Summit 2021."],
    achievements: [
      { label: "Membership", value: "50 → 250 (CV)" },
      { label: "Major AI events led", value: "4, incl. ITU AI Summit 2021 (CV)" },
    ],
  }, 10),
  pub("experience", "itu-ai-club-executive-board", "Executive Board Member", {
    company: "ITU AI Student Club",
    location: "Istanbul Technical University",
    start: "",
    kind: "leadership",
    highlights: ["Helped organize six events and ITU AI Summit 2020, reaching more than 500 attendees."],
    achievements: [{ label: "ITU AI Summit 2020 attendees", value: "500+ (CV)" }],
  }, 11),
  pub("experience", "itu-journal-club-executive-board", "Executive Board Member", {
    company: "ITU Journal Student Club",
    location: "Istanbul Technical University",
    start: "",
    kind: "leadership",
    highlights: ["Supported community growth and organized student social activities."],
  }, 12),
  pub("education", "itu-computer-engineering", "B.Sc. in Computer Engineering", {
    institution: "Istanbul Technical University",
    degree: "B.Sc. in Computer Engineering — 100% English program",
    start: "2019-09",
    end: "2024-07",
    kind: "degree",
  }, 0),
  pub("education", "prompt-engineering-for-developers", "Prompt Engineering for Developers", {
    institution: "DeepLearning.AI",
    issuer: "DeepLearning.AI",
    kind: "certification",
  }, 1),
];
