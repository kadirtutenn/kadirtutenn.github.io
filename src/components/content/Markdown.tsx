import { renderMarkdown } from "@/lib/markdown";

/** Sanitized markdown (renderMarkdown sanitizes). Renders nothing for empty input. */
export async function Markdown({ md, className = "prose" }: { md: unknown; className?: string }) {
  const html = await renderMarkdown(typeof md === "string" ? md : "");
  if (!html) return null;
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Section that disappears entirely when its markdown is empty (never placeholder text).
 * Headings start at h2: the window title bar owns the page's h1.
 */
export async function MdSection({ title, md, id, level = 2 }: { title: string; md: unknown; id?: string; level?: 2 | 3 }) {
  const html = await renderMarkdown(typeof md === "string" ? md : "");
  if (!html) return null;
  const H = level === 2 ? "h2" : "h3";
  return (
    <section className="doc-section" id={id}>
      <H>{title}</H>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  );
}
