# QA report (W3-QA, 2026-12-05)

Method: `next dev` on :3201 (dev mode, not prod build), Chromium via Playwright, `scripts/shot.mjs` + throwaway probes. Screenshots are JPEG (q55) in `docs/screenshots/{xp,mac,flow}/`; file names are the route with non-alphanumerics replaced by `_` (`__` = `/`). Axe-core is not installed: a11y checks are manual/DOM probes. Source untouched.

Result: all 20 public routes + /admin/login return 200 at 1440 and 390 in both envs, no horizontal overflow, exactly one `h1` per route. `/admin` redirects to `/admin/login?next=%2Fadmin`. Direct `/about` on a fresh profile never shows the intro; returning visit (introDone) skips it. Intro flow verified via click and Enter (idle, swiping, booting, welcome, transition, done) in both envs.

## Findings

Owner areas: xp, mac, scene, content, cms, sec.

| # | Sev | Route | Env | VP | Screenshot | Finding | Owner |
|---|---|---|---|---|---|---|---|
| 1 | P0 | `/places`, `/places/zz-test-place-delete-me(-2)` | both | all | `xp/_places_1440x900.jpg` | Two published entries titled "TEST PLACE (delete me)" are in the DB and rendered publicly (stats "2 cities, 6 days away"). Not in `src/content/seed`, so they come from test runs/CMS. They will also be in sitemap/JSON-LD. Delete and make e2e/cms tests clean up; spec forbids fabricated content. | content / cms |
| 2 | P1 | `/resume` | mac | 1440, 768, 390 | `mac/_resume_1440x900.jpg` | "Download PDF" button renders as a solid blue pill with no visible label (CV-download is a tracked metric). Sidebar thumbnail is a blank white rectangle (placeholder-looking). Name is a small uppercase label, not a heading-weight title. | mac |
| 3 | P1 | `/resume` | mac | 390 | `mac/_resume_390x844.jpg` | Layout broken: window does not fill width; a ~150px left strip shows the desktop icons through the window and the document is squeezed into the right 230px. | mac |
| 4 | P1 | all | mac | 390 | `mac/__390x844.jpg`, `mac/_projects_390x844.jpg` | Env switch (Windows/Mac/sound) sits on top of the menu bar: "Go"/"File"/"Help" are covered, and the inactive "Windows" label is dark-on-dark (unreadable at every viewport, see 1440 shots too). Contrast + overlap fail. | mac / scene |
| 5 | P1 | `/places` | both | 1440, 390 | `xp/_places_1440x900.jpg` | Map shows no tiles, only two floating markers on a blank background; console: "Worker failed to load" (MapLibre). CSP allows `worker-src blob:`, so verify against a prod build and with network access. `networkidle` never settles (shot.mjs timed out 90s on first load). Verify tiles/worker in prod; could also be sandbox network. | content / sec |
| 6 | P1 | `/` | both | all | `xp/__1440x900.jpg` | Home has no `<main>` landmark (all other routes do). Skip link target `#content` exists. | xp / mac |
| 7 | P1 | `/projects/[slug]`, `/journal/[slug]`, `/places/[slug]` | both | all | n/a (console) | Dev console error "URL data during prerendering ... params accessed outside Suspense" (and "Could not validate `instant`" on 404 slug). Triggers the red Next "Issue" badge; `next build` passed so route likely works, but navigation is not instant per Next 16 rules. Wrap param access in Suspense or set `instant=false`. | content |
| 8 | P1 | all content | xp | 1440 | `xp/__1440x900.jpg` | Wallpaper (blue sky, rolling green hill, clouds) is a near-recreation of the proprietary XP default; contradicts "no proprietary assets". Also "Start" tooltip wording is generic. Needs art-direction decision. | xp |
| 9 | P1 | `/` | xp, mac | 1440 | `flow/xp_drag_2_drag.jpg`, `flow/xp_intro_idle.jpg` | Mouse drag: dragging the card into the reader and releasing there returned the card to rest (phase stayed `idle` for 30 s); no accepted state. Click and Enter work. May need a longer dwell or passing the slot, but there is no hint of what is required. Test with a real pointer before sign-off; touch swipe not tested. | scene |
| 10 | P2 | `/journal/*`, `/bookmarks` | both | 1440 | `xp/_journal_my_first_computer_ran_windows_xp_1440x900.jpg`, `mac/_journal_my_first_computer_ran_windows_xp_1440x900.jpg` | Browser address bar hardcodes `http://localhost:3000/...` (derived from default site URL) instead of the real origin; shows :3000 while served on :3201. | xp / mac |
| 11 | P2 | `/tech-stack` | both | 1440 | `xp/_tech_stack_1440x900.jpg` | Rows "JavaScript", "SQL", "HTML" show only an em dash: looks unfinished. Hide empty rows or mark as unpublished. | content |
| 12 | P2 | `/now` | xp | 1440 | `xp/_now_1440x900.jpg` | No visible heading; text starts flush at the window top edge with no padding; large empty area. | xp / content |
| 13 | P2 | `/bookmarks`, `/lab` | both | 1440 | `xp/_bookmarks_1440x900.jpg`, `xp/_lab_1440x900.jpg` | Empty states only ("No bookmarks / lab entries published yet"): acceptable per no-fabrication rule, but windows are mostly blank. | content |
| 14 | P2 | `/` | xp | 390 | `xp/__390x844.jpg` | Desktop icons run under the env switch ("Ideas" icon clipped by it); second icon column order differs from 1440. | xp |
| 15 | P2 | `/places`, `/` | xp | 390 | `xp/_places_390x844.jpg` | "Start" button partly hidden by Next dev badge (dev only); taskbar button label truncated. Ignore in prod. | xp |
| 16 | P2 | all | mac | 390 | `mac/__390x844.jpg` | Dock at 390 clips first icon; mobile window title bar shows only 2 traffic lights; desktop icon grid fills right-to-left (reading order reversed vs DOM/tab order). | mac |
| 17 | P2 | `/journal/[slug]` | mac | 1440 | `mac/_journal_my_first_computer_ran_windows_xp_1440x900.jpg` | "CONTENTS" heading is H2-sized (oversized vs XP small label); window overlaps desktop icons that stay cut off behind it ("urnal", "ookmarks"). Same icon clipping on every mac window at 1440. | mac |
| 18 | P2 | `/about` | mac | 390 | `mac/_about_390x844.jpg` | Generic grey silhouette avatar reads as placeholder; no photo (photography excluded) so remove or replace with an original mark. | mac / content |
| 19 | P2 | `/` | xp, mac | 1440 | `flow/xp_intro_idle.jpg` | Card at rest is tiny and low contrast (name text ~6px, bottom right, partly under hint); already on polish backlog. Hint text grey on beige is below 4.5:1. | scene |
| 20 | P2 | `/lab`, `/tech-stack` | both | 1440 | `mac/_lab_1440x900.jpg` | Terminal styling prints fake commands (`ls -l notes experiments`, `type lab.txt`, `cat STACK.md`); static, but borders the "not a terminal" directive. Consider plain headings. | xp / mac |
| 21 | P2 | `/`, `/projects` | both | 1440 | `flow/focus_xp_projects.jpg` | Tab order: skip link, then 15 desktop icons + Start/env switch before window content (content reached only via skip link). Focus ring visible (XP dotted outline, mac ring). Start menu opens with Enter, items reachable by Tab, Esc returns focus to Start. | xp / mac |
| 22 | P2 | all | xp | 1440 | `xp/__1440x900.jpg` | Desktop icon labels (white, shadow) on pale cloud/white hill ("Ideas", "Where it all started.txt") fall under 4.5:1. | xp |
| 23 | P2 | 404 | both | 1440 | n/a | Unknown slug returns 404 correctly but has no desktop chrome (default Next 404 page). | content |

## Differentiation check (XP vs mac)

Pass. XP: left icon column on Bliss-like wallpaper, bottom taskbar + Start menu, Luna-style title bars, Explorer task pane / address bar / WordPad ruler per route, Tahoma-like type. Mac: top menubar with app-name switching, right-aligned icon grid, floating Dock with active dots, traffic lights, Finder/Preview/Safari/Notes/Terminal/Maps chrome per route, different intro hardware (CRT + tower vs all-in-one). Not a colour swap. Icons are original SVG, no emoji icons seen. No SaaS-dashboard look on public routes; admin login is plain and generic (acceptable per spec).

## Accessibility spot checks

- Skip link first in tab order in both envs; works. Focus visible on desktop icons, Start, menubar buttons, window controls.
- Landmarks/headings: one `h1` per route; `<main>` missing on `/` only (6).
- Reduced motion: `data-motion="reduce"` set; intro still shown (not skipped) with `Skip intro / Esc` available; screenshot `flow/xp_intro_reduced.jpg`. Animation reduction itself not frame-verified.
- Skip intro: button visible and focusable; Esc handler present (not pressed in test).
- Contrast: only visual estimates (items 4, 19, 22 and mac Download button 2); no axe run.

## Not tested

Authenticated CMS (no credentials; only /admin/login and redirect checked); audio/sound; touch swipe/pinch on a real device; screen reader; Lighthouse / Core Web Vitals (dev server only); sitemap/RSS/OG/JSON-LD output; `/places/[slug]` visual (screenshot not taken, only status/console); production build behaviour (dev overlays and instant-shell warnings may differ); mouse drag acceptance (see 9); Dock arrow-key behaviour; WCAG 2.2 target-size.
