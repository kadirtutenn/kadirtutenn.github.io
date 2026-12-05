import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { SITE_URL } from "@/lib/site";
import { withUtm } from "@/marketing/utm";

/**
 * Shared page building blocks. Every page renders ONE root (<article className="doc">)
 * so theme interiors (e.g. the XP WordPad sheet) can style it as a single document.
 */

export function Doc({ children, wide = false, label }: { children: ReactNode; wide?: boolean; label?: string }) {
  return (
    <article className={wide ? "doc doc--wide" : "doc"} aria-label={label}>
      {children}
    </article>
  );
}

/** Page header. `title` is an h2: the window title bar owns the h1. */
export function DocHeader({ kicker, title, lede, children }: { kicker?: ReactNode; title?: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="doc-head">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      {title ? <h2 className="doc-title">{title}</h2> : null}
      {lede ? <p className="lede">{lede}</p> : null}
      {children}
    </header>
  );
}

/** Inline metadata line; falsy items are dropped. */
export function Meta({ items }: { items: ReactNode[] }) {
  const xs = items.filter((x) => x !== null && x !== undefined && x !== false && x !== "");
  if (!xs.length) return null;
  return (
    <p className="meta">
      {xs.map((x, i) => (
        <Fragment key={i}>
          {i > 0 ? <span className="meta__sep" aria-hidden="true"> · </span> : null}
          <span>{x}</span>
        </Fragment>
      ))}
    </p>
  );
}

export type IndexItem = { href: string; title: string; meta?: ReactNode[]; summary?: string; aside?: ReactNode };

/** Editorial index: hairline-separated rows, no cards. */
export function EntryIndex({ items, headingLevel = 3 }: { items: IndexItem[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ol className="entry-index" role="list">
      {items.map((it) => (
        <li key={it.href}>
          <H className="entry-index__title">
            <Link href={it.href}>{it.title}</Link>
          </H>
          {it.meta ? <Meta items={it.meta} /> : null}
          {it.summary ? <p className="entry-index__summary">{it.summary}</p> : null}
          {it.aside}
        </li>
      ))}
    </ol>
  );
}

/** Outbound links row. External links open in a new tab; analytics tracks them. */
/** Tag outbound links so destination analytics can attribute the visit to this portfolio. */
export function tagged(href: string): string {
  try {
    return withUtm(href, { source: new URL(SITE_URL).hostname, medium: "referral", campaign: "portfolio" });
  } catch {
    return href;
  }
}

export function OutLinks({ links }: { links: { label: string; href: string; primary?: boolean }[] }) {
  const xs = links.filter((l) => l.href);
  if (!xs.length) return null;
  return (
    <ul className="out-links" role="list">
      {xs.map((l) => (
        <li key={l.href + l.label}>
          <a href={tagged(l.href)} className={l.primary ? "button" : undefined} target="_blank" rel="noopener" data-outbound>
            {l.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function TagList({ tags, hrefFor, label = "Tags" }: { tags: string[]; hrefFor?: (t: string) => string; label?: string }) {
  if (!tags.length) return null;
  return (
    <ul className="tag-list" role="list" aria-label={label}>
      {tags.map((t) => (
        <li key={t}>{hrefFor ? <Link href={hrefFor(t)}>{t}</Link> : t}</li>
      ))}
    </ul>
  );
}

/** Plain share-intent URLs (no SDKs, no tracking scripts). */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "X", href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "Reddit", href: `https://www.reddit.com/submit?url=${u}&title=${t}` },
  ];
  return (
    <p className="share">
      <span className="share__label">Share</span>
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener">
          {l.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </p>
  );
}

export function Related({ title, items }: { title: string; items: { href: string; title: string; note?: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="doc-section related">
      <h2>{title}</h2>
      <ul role="list">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href}>{it.title}</Link>
            {it.note ? <span className="related__note"> — {it.note}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Sidebar navigation block in the shape both themes style: h2 + ul. */
export function SideNav({ title, links, current }: { title: string; links: { href: string; label: string }[]; current?: string }) {
  if (!links.length) return null;
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            {/* non-page routes (feeds, files) need a plain anchor */}
            {/\.\w+$/.test(l.href) ? (
              <a href={l.href}>{l.label}</a>
            ) : (
              <Link href={l.href} aria-current={l.href === current ? "page" : undefined}>
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
