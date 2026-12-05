import type { NextConfig } from "next";

// Static export for GitHub Pages (https://kadirtutenn.github.io). No server, no database:
// content is read from src/content/seed at build time. Admin/CMS/API live on `main` only.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/portfolio",
  env: { NEXT_PUBLIC_BASE_PATH: "/portfolio" },
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        // Only our own CSS: running Tailwind on node_modules CSS (maplibre-gl) breaks url() rewriting.
        condition: { not: "foreign" },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
