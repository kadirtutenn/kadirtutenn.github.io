# Task board (maintained by lead)

Status: ⏳ queued · 🔄 running · 🔍 in review · ✅ integrated · ⛔ blocked

| ID | Agent | Owns (files) | Depends on | Status | Notes / tests |
|---|---|---|---|---|---|
| T0 | Lead | contracts (see CONTRACTS.md), `src/app/layout.tsx`, `src/app/(site)/layout.tsx`, `AppWindow.tsx`, `tokens.css`, docs/ | — | ✅ | tsc clean |
| T1 | BE — backend/db/auth/API | `src/db/**` (except schema contract), `drizzle/**`, `scripts/**`, `src/server/**`, `src/lib/auth.ts`, `src/proxy.ts`, `src/app/api/**` (except `api/track`, `api/ai`), `src/lib/storage.ts`, `tests/server/**` | T0 | 🔄 | |
| T2 | XP — Windows XP experience | `src/themes/xp/**`, `src/styles/xp.css`, `public/icons/xp/**`, `public/xp/**` | T0 | 🔄 | |
| T3 | MAC — macOS experience | `src/themes/mac/**`, `src/styles/mac.css`, `public/icons/mac/**`, `public/mac/**` | T0 | 🔄 | |
| T4 | SCENE — intro, card, CRT, boot, audio | `src/scene/**`, `src/audio/**`, `src/styles/scene.css`, `public/scene/**`, `tests/scene/**` | T0 | 🔄 | |
| T5 | CMS — admin + editorial platform | `src/app/admin/**`, `src/components/admin/**`, `src/components/editor/**`, `src/app/(site)/journal/**`, `src/app/rss.xml/**` | T0, T1 contract | 🔄 | |
| T6 | CONTENT — verified content + public pages | `src/content/seed/**`, `src/app/(site)/**` except journal & home/layout, `src/components/content/**`, `src/styles/content.css`, `src/app/resume.pdf/**` | T0 | 🔄 | |
| T7 | MKT — SEO, analytics, distribution | `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/**/opengraph-image.tsx`, `src/marketing/**`, `src/app/api/track/**`, `src/app/api/ai/**`, `src/server/ai.ts`, `src/app/admin/analytics/**`, `src/app/admin/distribute/**` | T0 | 🔄 | |
| T8 | SEC — security audit (review) | read-only + `docs/SECURITY.md`, `tests/security/**` | T1,T5,T7 merged | ⏳ | |
| T9 | QA — perf/a11y/responsive/visual | read-only + `docs/QA.md`, screenshots in `docs/screenshots/` | all merged | ⏳ | |
| T10 | INT — integration tests & deploy | `e2e/**`, `playwright.config.ts`, `vitest.config.ts`, `docs/DEPLOY.md`, `README.md`, `.env.example`, `vercel.json` | all merged | ⏳ | |

## Wave 2 (relaunched 2026-12-05 15:30 — previous wave-2 agents never produced output)
Worktree setup for every agent: `ln -s /Users/abdulkadirtuten/Desktop/portfolio/node_modules node_modules && ln -s /Users/abdulkadirtuten/Desktop/portfolio/.env.local .env.local`
Visual check: `PORT=<yours> PREFS='{"env":"xp","introDone":true}' sh scripts/heavy.sh node scripts/shot.mjs <outdir> /path ...`

| ID | Combined roles | Owns | Port | Status |
|---|---|---|---|---|
| W2-SEC | Security architect + backend/auth/infra | `src/lib/auth.ts`, `src/server/{auth,session,ratelimit,assets,errors}.ts`, `src/lib/storage.ts`, `src/proxy.ts`, `src/db/**`, `drizzle/**`, `scripts/**` (not shot/heavy), `src/app/admin/login/**`, `src/app/admin/security/**`, `src/app/api/auth/**`, `tests/server/**`, `tests/security/**`, `.github/**`, `docs/SECURITY.md`, `next.config.ts` (headers only) | 3101 | ✅ |
| W2-CMS | CMS + editorial + AI repurposing | `src/app/admin/**` except login/security/analytics, `src/components/admin/**`, `src/components/editor/**`, `src/server/{entries,preview,backup,ai}.ts`, `src/app/api/admin/**`, `src/app/api/ai/**`, `tests/cms/**` | 3102 | ✅ |
| W2-CONTENT | Content + public pages + journal + places map + CV PDF + SEO/analytics | `src/content/seed/**`, `src/app/(site)/**` except `layout.tsx`/`page.tsx`, `src/components/content/**`, `src/styles/content.css`, `src/app/resume.pdf/**`, `src/app/rss.xml/**`, `src/lib/seo.ts`, `src/app/{sitemap,robots,opengraph-image}.ts*`, `src/marketing/**`, `src/app/api/track/**`, `src/server/analytics.ts`, `src/app/admin/analytics/**`, `tests/content/**`, `docs/MISSING_CONTENT.md` | 3103 | ✅ |
| W2-XP | Windows XP experience | `src/themes/xp/**`, `src/styles/xp.css`, `public/icons/xp/**`, `public/xp/**` | 3104 | ✅ |
| W2-MAC | macOS experience | `src/themes/mac/**`, `src/styles/mac.css`, `public/icons/mac/**`, `public/mac/**` | 3105 | ✅ |
| W2-SCENE | Intro scene, hardware art, card/reader, boot, audio, env selector | `src/scene/**`, `src/audio/**`, `src/styles/scene.css`, `public/scene/**`, `src/lib/prefs.ts`, `tests/scene/**` | 3106 | ✅ |
| W3 | Lead: integration, e2e, independent browser QA, deploy | `e2e/**`, `playwright.config.ts`, `README.md`, `docs/{DEPLOY,QA}.md`, `.env.example`, layouts | — | ⏳ |

## Wave 2b (relaunched 2026-12-05 — wave-2 agents died mid-flight; lead committed each worktree's WIP, agents resume in the SAME worktrees)
All six on Sonnet 5.5 @ medium effort; Haiku 5.5 reserved for mechanical verify/merge-gate runs.

## Integration log
- (lead) Decision: stay on Next.js 16 (spec §9).
- (lead) Wave 1 interrupted mid-flight; partial work committed as WIP per branch and merged (no conflicts).
- (lead) ADR-1: replace custom JWT/scrypt session with **Better Auth 1.7** (maintained; DB sessions w/ revocation, built-in rate limiting, TOTP 2FA, passkeys, `disableSignUp`). Spec §4 forbids custom auth/session. `requireAdmin()`/`getAdmin()` signatures stay stable for CMS.
- (lead) ADR-2: art = hand-authored, layered, lit SVG/CSS 2.5D (original; no proprietary assets, no paid generation, no big downloads). 3D not justified.
- (lead) Heavy commands (tsc/vitest/build/playwright) must run via `sh scripts/heavy.sh <cmd>` (global mutex, 8 GiB budget).
- (lead) W2-XP merged. Open: content.css `.meta` spans need separators (CONTENT).
- (lead) W2-SEC merged (tsc clean, 164/164 server+security tests per agent). Open: apply `drizzle/0001_auth.sql`; add BETTER_AUTH_SECRET/BETTER_AUTH_URL/ADMIN_EMAIL to `.env.example` (W3); CSP keeps 'unsafe-inline' (documented); admin pages calling getAdmin() need <Suspense>.
- (lead) W2-CONTENT + W2-CMS merged. Main: tsc clean, vitest 211/211. Fixed track visitor hash → BETTER_AUTH_SECRET.
- (lead) Typed routes: run `sh scripts/heavy.sh npx next typegen` before `tsc` after adding routes (stale `.next/types` caused false AppRoutes errors).
- (lead) Prod env needed: NEXT_PUBLIC_SITE_URL, BETTER_AUTH_SECRET/URL, ADMIN_EMAIL; optional AI_GATEWAY_API_KEY, AI_MODEL, AI_BASE_URL. Admin UI not yet browser-checked (W3).
- (lead) W2-SCENE merged. Main: tsc clean, vitest 218/218. Worktree visual checks: symlinked node_modules breaks Turbopack → use `cp -cR` (APFS clone). Polish backlog: card text small at rest, mac screen reflection; audio not listened to; touch untested on device.
- (lead) W2-MAC merged; lead wrapped XPChrome usePathname in Suspense (same pattern as MacChrome) so dynamic routes work under cacheComponents. Main: tsc clean, vitest 218/218. Wave 2 complete → W3.
- (lead) Polish backlog: Journal hr heavy in mac News style; MacTitleBar title aria-hidden relies on XPTitleBar owning #window-title.
- (lead) First green `next build` on main (80 pages). Fixes: removed stray node_modules/node_modules symlink (agents' `ln -sf` into an existing link); Tailwind turbopack loader limited to `{not:'foreign'}`. Worktree setup must use `cp -cR` for node_modules, never `ln -sf`. Note: an OG image hits a glyph '□' with no font (dynamic font 400).
- (lead) W3: E2E suite (27 pass / 4-5 fixme), QA report docs/QA.md (1 P0, 8 P1, 14 P2). P0 fixed by lead: deleted 2 stray 'TEST PLACE (delete me)' rows (ids 101-102, created 11:40 by an interrupted earlier run) from local DB. Fix round launched: FIX-CONTENT, FIX-MAC, FIX-XP, FIX-SCENE (Sonnet 5.5 @ medium, main checkout, path-scoped commits).
- (lead) Fix round merged (7eab692 xp, a8ac9d8 mac, cd322ac content, 4f7b79b scene, 917830a avatar). Main: tsc clean, vitest 220/220, next build green (79 pages), playwright e2e 34/34, 0 fixme.
- (lead) Known tradeoff: unknown dynamic slugs return HTTP 200 + noindex + not-found UI (Next 16 documented behaviour: notFound() inside Suspense after streaming starts, with partialPrefetching ON). Real 404 would require awaiting params outside Suspense / dropping partialPrefetching. Unmatched routes (/nope) return 404.
- (lead) Open: /places map fix unverified (no published place); OG image glyph '□' font 400; XP env switch at 390 may collide with long window titles; deploy steps untested; admin UI not browser-checked (needs credentials).
