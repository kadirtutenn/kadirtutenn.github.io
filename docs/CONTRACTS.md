# Shared contracts (owner: lead — change only via the lead)

Stack: Next.js 16 App Router (Cache Components ON), React 19, TS strict, Tailwind 4,
Drizzle + Postgres (postgres.js driver; Neon in prod, local Postgres in dev),
Zustand, Motion, Tiptap 3, MapLibre GL + OpenFreeMap tiles, Vercel Blob, Web Audio.
Read `node_modules/next/dist/docs/` before using any Next API — v16 differs from training data
(`proxy.ts` replaces middleware, `'use cache'` + `cacheTag` + `updateTag`, `params` is a Promise,
`generateStaticParams` must return ≥1 item → use `listSlugs()`).

## Frozen modules (import, don't edit)
| Module | Contract |
|---|---|
| `src/content/types.ts` | `CONTENT_TYPES`, `SETTINGS` field registry; `validateEntry()`, `isPublic()`, `slugify()`, `readingMinutes()` |
| `src/content/queries.ts` | Public reads: `listEntries(type)`, `getEntry(type, slug)`, `listSlugs(type)`, `getSetting(key)`, `searchArticles(q)`, `resolveRefs()`, `str/arr/pairs` helpers. Cache tag **`content`**. |
| `src/db/schema.ts` | tables `entries`, `settings`, `assets`, `events`, `distributions` |
| `src/lib/markdown.ts` | `renderMarkdown(md) → sanitized HTML`, `headings(md)` |
| `src/lib/prefs.ts` | `usePrefs()` {env, sound, volume, introDone}; localStorage `pf-prefs`; `<html data-env data-intro data-motion>` |
| `src/themes/contract.ts` | `APPS` registry (section → route, icon key, XP/mac app metaphor), `ChromeProps`, `TitleBarProps`, `WindowToolbarProps` |
| `src/components/AppWindow.tsx` | one window per public route; `<AppWindow app path title? sidebar?>` |
| `src/audio/index.ts` | `play(SoundName)`, `unlockAudio()` |
| `src/styles/tokens.css` | `--ui-*` tokens, `.xp-only` / `.mac-only` |

## Rendering model
- Both chromes are server-rendered; CSS hides one via `[data-env]`. Switching env never changes URL or remounts content.
- Every public route renders exactly one `<AppWindow>`; content inside is semantic HTML using `.prose`/content classes from `content.css` and only `--ui-*` tokens.
- Theme stylesheets style windows via `[data-env="xp"] .app-window[data-app="resume"] …`.
- Intro only on `/` when `data-intro` ≠ `done`. Direct links never show it.
- Public routes: `/about /resume /experience /education /tech-stack /projects /projects/[slug] /open-source /journal /journal/[slug] /journal/category/[category] /journal/tag/[tag] /lab /lab/[slug] /ideas /bookmarks /now /places /places/[slug] /interests` + `/rss.xml /sitemap.xml /robots.txt /resume.pdf`.
- Admin: `/admin/**` (no desktop chrome). Mutations = Server Actions guarded by `requireAdmin()` and followed by `updateTag("content")`.

## Rules for every agent
1. Only edit files you own (TASKBOARD.md). Need a change elsewhere → write it in your final report.
2. Do NOT edit `package.json`/lockfile. Need a dependency → report it; don't install.
3. No proprietary Microsoft/Apple assets (logos, Bliss, chimes, SF fonts files). Original SVG/CSS/synth only.
4. No photo gallery, albums, contact page/form, inquiries. No fabricated personal facts or metrics.
5. Memory budget: never run `next build` or `next dev` (lead/integration only). Use `npx tsc --noEmit`, `npx vitest run`.
6. Commit on your worktree branch with clear messages; finish with a report: files, decisions, tests run + output, open issues.
