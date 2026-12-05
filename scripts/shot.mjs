// Visual check for agents: start `next dev` on PORT in the cwd, screenshot URLs at
// viewports, stop the server. Always run via the mutex:
//   sh scripts/heavy.sh node scripts/shot.mjs <outDir> /path1 /path2 ...
// Env: PORT (default 3100), VIEWPORTS ("1440x900,390x844"), PREFS (JSON for localStorage pf-prefs state),
//      WAIT_MS (extra wait after load, default 600), COOKIE ("name=value" sent to localhost, e.g. an admin session)
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [out = "shots", ...paths] = process.argv.slice(2);
const port = process.env.PORT ?? "3100";
const vps = (process.env.VIEWPORTS ?? "1440x900,390x844").split(",").map((v) => v.split("x").map(Number));
mkdirSync(out, { recursive: true });
const dev = spawn("npx", ["next", "dev", "-p", port], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_OPTIONS: "--max-old-space-size=3072" } });
let log = "";
dev.stdout.on("data", (d) => (log += d));
dev.stderr.on("data", (d) => (log += d));
const base = `http://localhost:${port}`;
try {
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(base + "/robots.txt")).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  const browser = await chromium.launch();
  for (const [w, h] of vps) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    if (process.env.PREFS) await ctx.addInitScript((p) => localStorage.setItem("pf-prefs", JSON.stringify({ state: JSON.parse(p), version: 0 })), process.env.PREFS);
    if (process.env.COOKIE) {
      const [name, ...v] = process.env.COOKIE.split("=");
      await ctx.addCookies([{ name, value: v.join("="), domain: "localhost", path: "/" }]);
    }
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
    page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text()));
    for (const p of paths.length ? paths : ["/"]) {
      const res = await page.goto(base + p, { waitUntil: "networkidle", timeout: 90000 }).catch((e) => (console.log("GOTO", p, e.message), null));
      await page.waitForTimeout(Number(process.env.WAIT_MS ?? 600));
      const file = `${out}/${p.replace(/[^a-z0-9]+/gi, "_") || "root"}_${w}x${h}.png`;
      await page.screenshot({ path: file });
      console.log(res?.status(), file);
    }
    await ctx.close();
  }
  await browser.close();
} finally {
  dev.kill("SIGTERM");
  if (/error/i.test(log)) console.log(log.split("\n").filter((l) => /error|warn/i.test(l)).slice(0, 30).join("\n"));
}
process.exit(0);
