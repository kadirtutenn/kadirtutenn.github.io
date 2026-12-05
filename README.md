# Portfolio

Personal portfolio rendered as a retro desktop: a hardware intro boots into either a Windows XP-style or a macOS-style interface (switchable, same URLs and content), plus a journal, projects, resume PDF and places map.

Live: https://kadirtutenn.github.io/

## Stack
Next.js 16 (static export), React 19, TypeScript, Tailwind 4, Zustand, Motion, MapLibre. Tests: Vitest, Playwright.

Content is read from `src/content/seed` at build time. There is no server, database or admin.

## Develop
```bash
npm install
npm run dev
npm run build   # static site in out/
```


## License
[Apache-2.0](LICENSE) © 2026 Abdulkadir Tüten
