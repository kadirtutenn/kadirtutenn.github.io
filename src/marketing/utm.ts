/** UTM helpers — shared by the tracker, share-link builder and AI drafts (client-safe). */
export type Utm = { source?: string; medium?: string; campaign?: string; content?: string; term?: string };
export const UTM_KEYS = ["source", "medium", "campaign", "content", "term"] as const;

/** Append/replace utm_* params, preserving existing query and hash. Empty values are skipped. */
export function withUtm(url: string, utm: Utm): string {
  const u = new URL(url);
  for (const k of UTM_KEYS) {
    const v = utm[k]?.trim();
    if (v) u.searchParams.set(`utm_${k}`, v);
  }
  return u.toString();
}

/** Read utm_source/medium/campaign from a query string (values clipped to 100 chars). */
export function readUtm(search: string): { utm_source: string; utm_medium: string; utm_campaign: string } {
  const p = new URLSearchParams(search);
  const g = (k: string) => (p.get(k) ?? "").slice(0, 100);
  return { utm_source: g("utm_source"), utm_medium: g("utm_medium"), utm_campaign: g("utm_campaign") };
}
