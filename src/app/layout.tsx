import type { Metadata, Viewport } from "next";
import { PREFS_BOOTSTRAP } from "@/lib/prefs";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Abdulkadir Tüten", template: "%s — Abdulkadir Tüten" },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#245edb" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-env="xp" suppressHydrationWarning>
      <head>
        {/* Pre-paint: restore environment / intro state (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: PREFS_BOOTSTRAP }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
