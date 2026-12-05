import { createHash } from "node:crypto";
import { z } from "zod";

/** Server-side tracking primitives (pure; used by /api/track and tests). */
export const TRACK_KINDS = ["pageview", "outbound", "cv_download", "read"] as const;
export const MAX_BODY = 2048;

const short = (n: number) => z.string().max(n).default("");

export const trackPayload = z
  .object({
    kind: z.enum(TRACK_KINDS),
    path: z.string().max(300).regex(/^\/[^\s]*$/, "site path"),
    target: short(500),
    referrer: short(200),
    utm_source: short(100),
    utm_medium: short(100),
    utm_campaign: short(100),
  })
  .strict();
export type TrackPayload = z.infer<typeof trackPayload>;

/** Parse a raw beacon body. Returns null for oversize, non-JSON or invalid payloads. */
export function parseTrack(raw: string): TrackPayload | null {
  if (raw.length > MAX_BODY) return null;
  try {
    const r = trackPayload.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

// ponytail: UA heuristic only; misses headless browsers that spoof UAs. Add a server-side challenge if bot noise matters.
const BOT_RE = /bot|crawl|spider|slurp|preview|fetch|monitor|lighthouse|headless|curl|wget|python|httpclient|axios|node-fetch|scrapy|facebookexternalhit|embedly|whatsapp|telegram/i;
export const isBot = (ua: string | null | undefined) => !ua || ua.length < 10 || BOT_RE.test(ua);

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/**
 * Anonymous daily visitor id: SHA-256(dailySalt + ip + ua) → 16 hex chars.
 * dailySalt = SHA-256(secret + UTC date), so ids rotate at midnight UTC and
 * cannot be linked across days or reversed without the secret. Raw IP/UA are never stored.
 */
export function visitorHash(ip: string, ua: string, secret: string, now = new Date()): string {
  const salt = sha256(`${secret}:${now.toISOString().slice(0, 10)}`);
  return sha256(`${salt}:${ip}:${ua}`).slice(0, 16);
}

/** Keep only the host of a referrer URL (or "" if same-site/invalid). */
export function referrerHost(ref: string, ownHost?: string): string {
  try {
    const h = new URL(ref.includes("://") ? ref : `https://${ref}`).hostname.replace(/^www\./, "");
    return h && h !== ownHost ? h.slice(0, 200) : "";
  } catch {
    return "";
  }
}

// ponytail: per-instance in-memory limiter; resets on cold start and isn't shared across instances. Move to Postgres/KV if abuse shows up.
const WINDOW_MS = 60_000;
const LIMIT = 60;
const hits = new Map<string, { n: number; t: number }>();
export function rateLimited(visitor: string, now = Date.now()): boolean {
  const h = hits.get(visitor);
  if (!h || now - h.t > WINDOW_MS) {
    if (hits.size > 10_000) hits.clear();
    hits.set(visitor, { n: 1, t: now });
    return false;
  }
  return ++h.n > LIMIT;
}
