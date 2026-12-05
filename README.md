# Portfolio

Personal portfolio rendered as a retro desktop: a hardware intro boots into either a Windows XP-style or a macOS-style interface (switchable, same URLs and content), plus a journal, projects, resume PDF, places map and an owner-only CMS.

## Stack
Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind 4, Drizzle + Postgres (Neon in prod), Better Auth (2FA, passkeys), Zustand, Motion, Tiptap, MapLibre, Vercel Blob. Tests: Vitest, Playwright.

## Local setup
```bash
npm install
cp .env.example .env.local      # set DATABASE_URL to a local Postgres, BETTER_AUTH_SECRET, ADMIN_EMAIL, ...
createdb portfolio
npm run db:migrate
npm run db:seed
ADMIN_PASSWORD='<12+ chars>' npx tsx scripts/create-admin.ts   # optional: admin at /admin/login
npm run dev
```

## Scripts
| Script | Purpose |
|---|---|
| `dev` / `build` / `start` | Next.js |
| `lint`, `typecheck` | ESLint, `tsc --noEmit` |
| `test` | Vitest (unit, server, security) |
| `e2e` | Playwright against `next dev -p 3202` |
| `db:generate` / `db:migrate` / `db:seed` | Drizzle |
| `scripts/create-admin.ts`, `check-prod-config.ts`, `backup.ts` | run with `npx tsx` |

## Docs
- [docs/SPEC.md](docs/SPEC.md) product spec
- [docs/CONTRACTS.md](docs/CONTRACTS.md) routes, modules, rendering model
- [docs/SECURITY.md](docs/SECURITY.md) threat model and controls
- [docs/DEPLOY.md](docs/DEPLOY.md) Vercel + Neon deploy, backup, rollback
- [docs/MISSING_CONTENT.md](docs/MISSING_CONTENT.md) content the owner still has to supply
- [docs/QA.md](docs/QA.md) QA report
