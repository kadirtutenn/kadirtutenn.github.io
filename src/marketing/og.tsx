import { ImageResponse } from "next/og";
import { getSetting } from "@/content/queries";
import { SITE_URL } from "@/lib/site";

/**
 * Shared OG card: a desktop window whose title bar blends both OS metaphors —
 * traffic lights on the left fading from a mac grey into an XP-blue bar with
 * square caption buttons on the right. Original shapes only, no OS assets.
 */
export const OG_SIZE = { width: 1200, height: 630 };

type Card = { label: string; title: string; meta?: string[] };

const dot = (bg: string) => <div style={{ width: 18, height: 18, borderRadius: 9, background: bg, marginRight: 10 }} />;
const btn = (bg: string, glyph: string) => (
  <div
    style={{
      width: 34, height: 30, marginLeft: 6, borderRadius: 5, background: bg, border: "2px solid rgba(255,255,255,0.85)",
      color: "white", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center",
    }}
  >
    {glyph}
  </div>
);

export async function ogCard({ label, title, meta = [] }: Card) {
  const [seo, profile] = await Promise.all([getSetting("seo"), getSetting("profile")]);
  const site = String(seo.siteName || profile.name || "Abdulkadir Tüten");
  const host = SITE_URL.replace(/^https?:\/\//, "");
  const t = title.length > 90 ? `${title.slice(0, 87)}…` : title;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", padding: 56,
          background: "linear-gradient(135deg, #0b3fa8 0%, #2a6fdb 45%, #c9ccd6 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1, display: "flex", flexDirection: "column", background: "#fbfbfd", borderRadius: 16, overflow: "hidden",
            boxShadow: "0 30px 60px rgba(0,0,0,0.35)", border: "1px solid rgba(0,0,0,0.25)",
          }}
        >
          <div
            style={{
              height: 58, display: "flex", alignItems: "center", padding: "0 16px",
              background: "linear-gradient(90deg, #e6e6ea 0%, #e6e6ea 30%, #3b7cf0 62%, #0a4ec9 100%)",
            }}
          >
            {dot("#ff5f57")}
            {dot("#febc2e")}
            {dot("#28c840")}
            <div style={{ marginLeft: 18, fontSize: 22, color: "#3a3a3c", display: "flex" }}>{label}</div>
            <div style={{ flex: 1, display: "flex" }} />
            {btn("#2f6fe0", "_")}
            {btn("#2f6fe0", "□")}
            {btn("#d8442b", "×")}
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 64px" }}>
            <div style={{ display: "flex" }}>
              <div
                style={{
                  fontSize: 24, color: "#0a4ec9", background: "#e7efff", borderRadius: 999, padding: "6px 18px",
                  textTransform: "uppercase", letterSpacing: 2,
                }}
              >
                {label}
              </div>
            </div>
            <div style={{ fontSize: t.length > 50 ? 60 : 72, fontWeight: 700, color: "#111", lineHeight: 1.1, marginTop: 26, display: "flex" }}>
              {t}
            </div>
            {meta.filter(Boolean).length > 0 && (
              <div style={{ fontSize: 28, color: "#5a5a60", marginTop: 24, display: "flex" }}>{meta.filter(Boolean).join("  ·  ")}</div>
            )}
          </div>
          <div
            style={{
              height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 64px",
              borderTop: "1px solid #e2e2e6", fontSize: 24, color: "#3a3a3c",
            }}
          >
            <div style={{ display: "flex", fontWeight: 700 }}>{site}</div>
            <div style={{ display: "flex", color: "#6e6e73" }}>{host}</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
