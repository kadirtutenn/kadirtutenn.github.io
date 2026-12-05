import "server-only";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/**
 * MARKDOWN CONTRACT: renderMarkdown(md) -> sanitized HTML string.
 * GFM (tables, footnotes = citations), math (KaTeX), code highlighting,
 * heading ids. Sanitized BEFORE highlighting/KaTeX so author HTML can't inject.
 */
const schema: typeof defaultSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code ?? []), ["className", /^language-./, "math-inline", "math-display"]],
    img: [...(defaultSchema.attributes?.img ?? []), "loading"],
  },
};

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeSanitize, schema)
  .use(rehypeSlug)
  .use(rehypeKatex)
  .use(rehypeHighlight, { detect: false, ignoreMissing: true })
  .use(rehypeStringify);

export async function renderMarkdown(md: string | undefined | null): Promise<string> {
  if (!md?.trim()) return "";
  return String(await processor.process(md));
}

export function headings(md: string) {
  return [...md.matchAll(/^(#{2,3})\s+(.+)$/gm)].map((m) => ({
    depth: m[1].length,
    text: m[2].trim(),
    id: m[2]
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-"),
  }));
}
