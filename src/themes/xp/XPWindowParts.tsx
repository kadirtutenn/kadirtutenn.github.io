"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { MouseEvent, RefObject } from "react";
import { APPS, appById, type AppId, type TitleBarProps, type WindowToolbarProps, type XpApp } from "@/themes/contract";
import { play } from "@/audio";
import { absoluteUrl, BASE } from "@/lib/site";

const icon = (key: string) => `${BASE}/icons/xp/${key}.svg`;
const reducedMotion = () =>
  document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Page-provided sidebars (h2 + ul blocks) become collapsible Explorer task-pane
 * panels. The toggle is xp-only and the collapsed state is a data attribute that
 * only xp.css reads, so the macOS sidebar is never affected.
 */
function useCollapsiblePanels(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const side = ref.current?.closest(".app-window")?.querySelector(".app-window__sidebar");
    if (!side) return;
    const made: HTMLButtonElement[] = [];
    side.querySelectorAll<HTMLElement>(":scope > :is(h2, h3)").forEach((h, i) => {
      const list = h.nextElementSibling as HTMLElement | null;
      if (!list || !/^(UL|OL|DIV|P)$/.test(list.tagName)) return;
      list.id ||= `xp-panel-${i}`;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "xp-only xp-pane__toggle";
      b.setAttribute("aria-controls", list.id);
      b.setAttribute("aria-expanded", "true");
      b.setAttribute("aria-label", `${h.textContent ?? ""} panel`);
      b.addEventListener("click", () => {
        const open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", String(open));
        if (open) delete list.dataset.xpCollapsed;
        else list.dataset.xpCollapsed = "";
      });
      h.append(b);
      made.push(b);
    });
    return () => made.forEach((b) => b.remove());
  }, [ref]);
}

/** Luna title bar: app icon, title, minimize / maximize / close cluster. */
export function XPTitleBar({ app, title, closeHref }: TitleBarProps) {
  const ref = useRef<HTMLElement>(null);
  const maxRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  useEffect(() => play("window-open"), []);
  useCollapsiblePanels(ref);

  const toggleMax = () => {
    const win = ref.current?.closest<HTMLElement>(".app-window");
    if (!win) return;
    const on = win.dataset.maximized !== "true";
    win.dataset.maximized = String(on);
    maxRef.current?.setAttribute("aria-pressed", String(on));
    maxRef.current?.setAttribute("aria-label", on ? "Restore window" : "Maximize window");
  };

  /** Short exit animation, then navigate; plain navigation for modified clicks / reduced motion. */
  const leave = (kind: "minimize" | "close") => (e: MouseEvent<HTMLAnchorElement>) => {
    play(kind === "close" ? "window-close" : "click");
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const win = ref.current?.closest<HTMLElement>(".app-window");
    if (!win || reducedMotion()) return;
    e.preventDefault();
    win.dataset.leaving = kind;
    setTimeout(() => router.push(closeHref), kind === "close" ? 120 : 200);
  };

  return (
    <header ref={ref} className="xp-only xp-titlebar" onDoubleClick={(e) => (e.target as HTMLElement).closest("a,button") || toggleMax()}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="xp-titlebar__icon" src={icon(appById(app).icon)} alt="" width={16} height={16} />
      <h1 id="window-title" className="xp-titlebar__title">{title}</h1>
      <div className="xp-titlebar__buttons">
        <Link href={closeHref} className="xp-tb xp-tb__min" aria-label="Minimize window" onClick={leave("minimize")} />
        <button ref={maxRef} type="button" className="xp-tb xp-tb__max" aria-label="Maximize window" aria-pressed="false" onClick={toggleMax} />
        <Link href={closeHref} className="xp-tb xp-tb__close" aria-label="Close window" onClick={leave("close")} />
      </div>
    </header>
  );
}

/** Decorative menu bars: aria-hidden, not focusable, never pretend to work. */
const MENUS: Partial<Record<XpApp, string[]>> = {
  Explorer: ["File", "Edit", "View", "Favorites", "Tools", "Help"],
  MyComputer: ["File", "Edit", "View", "Favorites", "Tools", "Help"],
  InternetExplorer: ["File", "Edit", "View", "Favorites", "Tools", "Help"],
  Notepad: ["File", "Edit", "Format", "View", "Help"],
  WordPad: ["File", "Edit", "View", "Insert", "Format", "Help"],
  Paint: ["File", "Edit", "View", "Image", "Colors", "Help"],
};

const parentOf = (path: string) => path.replace(/\/[^/]*\/?$/, "") || "/";
const GROUP_LABEL = { professional: "Professional", intellectual: "Intellectual", personal: "Personal" } as const;

/** C:\Portfolio\Projects\medbook-ai — first segment shown as the section's label. */
function dosPath(app: AppId, path: string) {
  const [, ...rest] = path.split("/").filter(Boolean);
  return ["C:", "Portfolio", appById(app).label, ...rest].join("\\");
}

function Tool({ kind, label, onClick, href }: { kind: string; label: string; onClick?: () => void; href?: string }) {
  const body = (
    <>
      <span className="xp-tool__glyph" aria-hidden="true" />
      <span className="xp-tool__label">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className={`xp-tool xp-tool--${kind}`}>
      {body}
    </Link>
  ) : (
    <button type="button" className={`xp-tool xp-tool--${kind}`} onClick={onClick}>
      {body}
    </button>
  );
}

/** Explorer's blue task pane (used when the page supplies no sidebar of its own). */
function TaskPane({ app, path }: { app: AppId; path: string }) {
  const def = appById(app);
  const siblings = APPS.filter((a) => a.group === def.group && a.id !== "story");
  const elsewhere = APPS.filter((a) => a.group !== def.group && "dock" in a && a.dock).slice(0, 3);
  return (
    <nav className="xp-taskpane" aria-label="Task pane">
      <details open>
        <summary>{GROUP_LABEL[def.group]}</summary>
        <ul>
          {siblings.map((a) => (
            <li key={a.id}>
              <Link href={a.href} aria-current={path === a.href ? "page" : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={icon(a.icon)} alt="" width={16} height={16} />
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      <details open>
        <summary>Other Places</summary>
        <ul>
          <li>
            <Link href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon("desktop")} alt="" width={16} height={16} />
              Desktop
            </Link>
          </li>
          {elsewhere.map((a) => (
            <li key={a.id}>
              <Link href={a.href}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={icon(a.icon)} alt="" width={16} height={16} />
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      <details open>
        <summary>Details</summary>
        <div className="xp-taskpane__details">
          <b>{def.label}</b>
          <span>{def.xp === "MyComputer" ? "System Folder" : "File Folder"}</span>
        </div>
      </details>
    </nav>
  );
}

/**
 * Per-program chrome around the content. The wrapper is `display: contents`
 * so each bar becomes its own row of the window grid (see xp.css).
 */
export function XPToolbar({ app, path }: WindowToolbarProps) {
  const kind = appById(app).xp;
  const menus = MENUS[kind];
  const explorer = kind === "Explorer" || kind === "MyComputer";
  const browser = kind === "InternetExplorer";
  const address = browser ? absoluteUrl(path) : dosPath(app, path);

  return (
    <div className="xp-only xp-chrome" data-kind={kind}>
      {menus ? (
        <div className="xp-menubar" aria-hidden="true">
          {menus.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      ) : null}

      {explorer || browser ? (
        <>
          <div className="xp-buttonbar" role="toolbar" aria-label="Navigation">
            <Tool kind="back" label="Back" onClick={() => history.back()} />
            <Tool kind="forward" label="Forward" onClick={() => history.forward()} />
            <span className="xp-buttonbar__sep" aria-hidden="true" />
            {explorer ? (
              <Tool kind="up" label="Up" href={parentOf(path)} />
            ) : (
              <>
                <Tool kind="refresh" label="Refresh" onClick={() => location.reload()} />
                <Tool kind="home" label="Home" href="/" />
              </>
            )}
          </div>
          <div className="xp-address">
            <span className="xp-address__label" aria-hidden="true">
              Address
            </span>
            <span className="xp-address__field">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon(browser ? "ie-page" : appById(app).icon)} alt="" width={16} height={16} />
              <span className="sr-only-focusable">Location: </span>
              <span className="xp-address__text">{address}</span>
              <span className="xp-address__drop" aria-hidden="true" />
            </span>
          </div>
        </>
      ) : null}

      {kind === "WordPad" ? (
        <div className="xp-formatbar" aria-hidden="true">
          <span className="xp-combo xp-combo--font">Georgia</span>
          <span className="xp-combo xp-combo--size">12</span>
          <span className="xp-fmt xp-fmt--b">B</span>
          <span className="xp-fmt xp-fmt--i">I</span>
          <span className="xp-fmt xp-fmt--u">U</span>
          <span className="xp-buttonbar__sep" />
          <span className="xp-fmt xp-fmt--al" />
          <span className="xp-fmt xp-fmt--ac" />
          <span className="xp-fmt xp-fmt--ar" />
        </div>
      ) : null}
      {kind === "WordPad" ? <div className="xp-ruler" aria-hidden="true" /> : null}

      {kind === "CommandPrompt" ? (
        <div className="xp-console-head" aria-hidden="true">
          {`${dosPath(app, path)}>`}
        </div>
      ) : null}

      {explorer ? <TaskPane app={app} path={path} /> : null}

      {explorer || browser ? (
        <div className="xp-statusbar" aria-hidden="true">
          <span>{browser ? "Done" : `${GROUP_LABEL[appById(app).group]} \u203a ${appById(app).label}`}</span>
          <span className="xp-statusbar__zone">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icon(browser ? "globe" : "stack")} alt="" width={16} height={16} />
            {browser ? "Internet" : "My Computer"}
          </span>
        </div>
      ) : null}
    </div>
  );
}
