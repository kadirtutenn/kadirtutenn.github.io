"use client";
// owner: MAC agent. Exports/signatures fixed by AppWindow.
// Title text is aria-hidden: XPTitleBar owns id="window-title" (the window's label).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { appById, type TitleBarProps, type WindowToolbarProps } from "@/themes/contract";
import { BASE, SITE_URL } from "@/lib/site";
import { play } from "@/audio";

const isMac = () => typeof document !== "undefined" && document.documentElement.dataset.env === "mac";

export function MacTitleBar({ app, title, closeHref }: TitleBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(false);

  useEffect(() => {
    if (isMac()) play("window-open");
  }, []);

  const toggleZoom = () => {
    const win = ref.current?.closest<HTMLElement>(".app-window");
    if (!win) return;
    const next = win.dataset.maximized !== "true";
    win.dataset.maximized = String(next);
    setMax(next);
  };
  const close = () => play("window-close");
  const label = appById(app).label;

  return (
    <div ref={ref} className="mac-only mac-titlebar" onDoubleClick={toggleZoom}>
      <div className="mac-lights">
        <Link href={closeHref} className="mac-light mac-light--close" aria-label={`Close ${label}`} onClick={close}>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.6 3.6l4.8 4.8M8.4 3.6L3.6 8.4" /></svg>
        </Link>
        <Link href={closeHref} className="mac-light mac-light--min" aria-label={`Minimize ${label}`} onClick={close}>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.8 6h6.4" /></svg>
        </Link>
        <button
          type="button"
          className="mac-light mac-light--zoom"
          aria-label={max ? `Restore ${label} window size` : `Zoom ${label} window`}
          aria-pressed={max}
          onClick={toggleZoom}
        >
          <svg viewBox="0 0 12 12" aria-hidden="true"><path className="fill" d="M3.4 3.4h3.9L3.4 7.3zM8.6 8.6H4.7l3.9-3.9z" /></svg>
        </button>
      </div>
      <span className="mac-title" aria-hidden="true">{title}</span>
    </div>
  );
}

const host = (() => {
  try {
    return new URL(SITE_URL).host;
  } catch {
    return "";
  }
})();

const Icon = ({ d, label }: { d: string; label?: string }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" className="mac-glyph">
    {label ? <title>{label}</title> : null}
    <path d={d} />
  </svg>
);

const G = {
  back: "M12.5 4.5L7 10l5.5 5.5",
  fwd: "M7.5 4.5L13 10l-5.5 5.5",
  grid: "M4 4h4.5v4.5H4zM11.5 4H16v4.5h-4.5zM4 11.5h4.5V16H4zM11.5 11.5H16V16h-4.5z",
  list: "M7 5.5h9M7 10h9M7 14.5h9M3.6 5.5h.8M3.6 10h.8M3.6 14.5h.8",
  cols: "M3.5 4.5h13v11h-13zM8 4.5v11M12 4.5v11",
  search: "M8.7 14a5.3 5.3 0 110-10.6 5.3 5.3 0 010 10.6zM12.6 12.6L16.5 16.5",
  share: "M10 12.5V3M6.8 6L10 2.8 13.2 6M6.5 8.5H5v8.5h10V8.5h-1.5",
  minus: "M5 10h10",
  plus: "M5 10h10M10 5v10",
  sidebar: "M3.5 4.5h13v11h-13zM8 4.5v11M5 7h1.5M5 9.5h1.5",
  lock: "M6.5 9V7a3.5 3.5 0 017 0v2M5.5 9h9v7h-9z",
  reader: "M4 5h12M4 8.3h12M4 11.6h12M4 14.9h7",
  compose: "M14.5 3.5l2 2-8 8H6.5v-2zM4 6v10h10",
  checklist: "M3.5 6l1.3 1.3L7 5M3.5 12l1.3 1.3L7 11M9.5 6.3h7M9.5 12.3h7",
  download: "M10 3v9.5M6.5 9L10 12.5 13.5 9M4.5 15.5h11",
  pin: "M10 17s-5-5-5-9a5 5 0 0110 0c0 4-5 9-5 9zM10 9.6a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2z",
};

function ShareButton() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable: nothing to do */
    }
  };
  return (
    <span className="mac-tb__share">
      <button type="button" className="mac-tb__btn" onClick={copy} aria-label="Copy link to this page">
        <Icon d={G.share} />
      </button>
      <span className="mac-tb__toast" role="status">{copied ? "Link copied" : ""}</span>
    </span>
  );
}

function HistoryNav() {
  return (
    <div className="mac-tb__nav">
      <button type="button" className="mac-tb__btn" aria-label="Back" onClick={() => history.back()}><Icon d={G.back} /></button>
      <button type="button" className="mac-tb__btn" aria-label="Forward" onClick={() => history.forward()}><Icon d={G.fwd} /></button>
    </div>
  );
}

/** Decorative search field (no search behaviour behind it, hidden from AT). */
const SearchPill = ({ text }: { text: string }) => (
  <div className="mac-tb__search" aria-hidden="true">
    <Icon d={G.search} />
    <span>{text}</span>
  </div>
);

export function MacToolbar({ app, path }: WindowToolbarProps) {
  const def = appById(app);
  switch (def.mac) {
    case "Finder":
      return (
        <div className="mac-only mac-tb" role="toolbar" aria-label={`${def.label} toolbar`}>
          <HistoryNav />
          <div className="mac-tb__end">
            <div className="mac-tb__seg" aria-hidden="true">
              <span className="is-on"><Icon d={G.grid} /></span>
              <span><Icon d={G.list} /></span>
              <span><Icon d={G.cols} /></span>
            </div>
            <ShareButton />
            <SearchPill text="Search" />
          </div>
        </div>
      );
    case "Preview":
      return (
        <div className="mac-only mac-tb" role="toolbar" aria-label={`${def.label} toolbar`}>
          <div className="mac-tb__nav mac-tb__nav--quiet" aria-hidden="true">
            <span className="mac-tb__btn"><Icon d={G.sidebar} /></span>
          </div>
          <div className="mac-tb__end">
            <div className="mac-tb__seg" aria-hidden="true">
              <span><Icon d={G.minus} /></span>
              <span><Icon d={G.plus} /></span>
            </div>
            {app === "resume" ? (
              <a className="mac-tb__btn" href={`${BASE}/resume.pdf`} aria-label="Download résumé as PDF"><Icon d={G.download} /></a>
            ) : null}
            <ShareButton />
            <SearchPill text="Search" />
          </div>
        </div>
      );
    case "Safari":
    case "News":
      return (
        <div className="mac-only mac-tb mac-tb--browser" role="toolbar" aria-label={`${def.label} toolbar`}>
          <HistoryNav />
          <div className="mac-tb__address" aria-hidden="true">
            <Icon d={G.reader} />
            <span className="mac-tb__url">
              <Icon d={G.lock} />
              {host}
              <span className="mac-tb__path">{path === "/" ? "" : path}</span>
            </span>
          </div>
          <div className="mac-tb__end"><ShareButton /></div>
        </div>
      );
    case "Maps":
      return (
        <div className="mac-only mac-tb" role="toolbar" aria-label={`${def.label} toolbar`}>
          <div className="mac-tb__end">
            <div className="mac-tb__seg mac-tb__seg--text" aria-hidden="true">
              <span className="is-on">Explore</span>
              <span>Satellite</span>
            </div>
            <ShareButton />
            <SearchPill text="Search Places" />
          </div>
        </div>
      );
    case "Notes":
    case "TextEdit":
    case "Contacts":
      return (
        <div className="mac-only mac-tb mac-tb--minimal" aria-hidden="true">
          <div className="mac-tb__end">
            {def.mac === "Notes" ? <span className="mac-tb__btn"><Icon d={G.checklist} /></span> : null}
            <span className="mac-tb__btn"><Icon d={G.compose} /></span>
          </div>
        </div>
      );
    default:
      return null; // Terminal: title bar only
  }
}
