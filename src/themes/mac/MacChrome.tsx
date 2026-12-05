"use client";
import { BASE } from "@/lib/site";

// owner: MAC agent. Menu bar, desktop shortcuts, Dock, wallpaper (CSS).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { APPS, appForPath, type ChromeProps, type Group } from "@/themes/contract";
import { usePrefs } from "@/lib/prefs";

const icon = (key: string) => `${BASE}/icons/mac/${key}.svg`;
const GROUPS: [Group, string][] = [
  ["professional", "Professional"],
  ["intellectual", "Intellectual"],
  ["personal", "Personal"],
];

type Item =
  | { kind: "link"; label: string; href: string; current?: boolean }
  | { kind: "action"; label: string; run: () => void }
  | { kind: "heading"; label: string }
  | { kind: "sep" };
interface Menu {
  id: string;
  label: string;
  items: Item[];
}

const sectionItems = (path: string): Item[] =>
  GROUPS.flatMap(([g, name], i) => [
    ...(i ? [{ kind: "sep" } as const] : []),
    { kind: "heading", label: name } as const,
    ...APPS.filter((a) => a.group === g).map(
      (a): Item => ({ kind: "link", label: a.label, href: a.href, current: path === a.href || path.startsWith(a.href + "/") }),
    ),
  ]);

/** Original "AT" monogram (also public/mac/monogram.svg). */
export function Monogram({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="mac-monogram">
      <path d="M3.2 20.5L9.4 4.2h1.9l6.2 16.3" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M6.1 13.9h8.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M12.6 4.2h8.6M16.9 4.2v16.3" fill="none" stroke="currentColor" strokeWidth="2.1" />
    </svg>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <span className="mac-menubar__clock" />;
  const day = now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const time = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return (
    <time className="mac-menubar__clock" dateTime={now.toISOString()}>
      <span className="mac-menubar__date">{day}</span> {time}
    </time>
  );
}

function MenuBar({ path, ownerName }: { path: string; ownerName: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const setEnv = usePrefs((s) => s.setEnv);
  const current = appForPath(path);
  const appName = current?.mac ?? "Finder";

  const toggleZoom = () => {
    const w = document.querySelector<HTMLElement>(".app-window");
    if (w) w.dataset.maximized = String(w.dataset.maximized !== "true");
  };

  const menus: Menu[] = [
    {
      id: "owner",
      label: ownerName,
      items: [{ kind: "link", label: `About ${ownerName}`, href: "/about" }, { kind: "sep" }, ...sectionItems(path)],
    },
    {
      id: "app",
      label: appName,
      items: [
        { kind: "heading", label: current ? `${current.label} — ${appName}` : "Desktop" },
        { kind: "link", label: "Hide Window", href: "/" },
        { kind: "sep" },
        { kind: "action", label: "Switch to Windows XP", run: () => setEnv("xp") },
      ],
    },
    {
      id: "file",
      label: "File",
      items: [
        { kind: "link", label: "Résumé (PDF)", href: "/resume.pdf" },
        { kind: "link", label: "Subscribe via RSS", href: "/rss.xml" },
        { kind: "sep" },
        { kind: "link", label: "Close Window", href: "/" },
      ],
    },
    {
      id: "view",
      label: "View",
      items: [
        { kind: "action", label: "Zoom Window", run: toggleZoom },
        { kind: "sep" },
        { kind: "action", label: "Windows XP Appearance", run: () => setEnv("xp") },
      ],
    },
    {
      id: "go",
      label: "Go",
      items: [
        { kind: "action", label: "Back", run: () => history.back() },
        { kind: "action", label: "Forward", run: () => history.forward() },
        { kind: "sep" },
        { kind: "link", label: "Desktop", href: "/", current: path === "/" },
        { kind: "sep" },
        ...sectionItems(path),
      ],
    },
    {
      id: "help",
      label: "Help",
      items: [
        { kind: "link", label: "Where it all started", href: "/journal/where-it-all-started" },
        { kind: "link", label: "Sitemap", href: "/sitemap.xml" },
      ],
    },
  ];

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const buttons = () => [...(rootRef.current?.querySelectorAll<HTMLButtonElement>(".mac-menubar__btn") ?? [])];
  const items = (id: string) => [...(rootRef.current?.querySelectorAll<HTMLElement>(`#mac-menu-${id} [role=menuitem]`) ?? [])];
  const focusItem = (id: string, idx: number) => requestAnimationFrame(() => {
    const list = items(id);
    list.at(idx % list.length)?.focus();
  });
  const openAt = (i: number, item = 0) => {
    const m = menus[(i + menus.length) % menus.length];
    setOpen(m.id);
    buttons()[(i + menus.length) % menus.length]?.focus();
    focusItem(m.id, item);
  };

  const onKey = (e: KeyboardEvent) => {
    const btns = buttons();
    const bi = btns.indexOf(document.activeElement as HTMLButtonElement);
    const mi = menus.findIndex((m) => m.id === open);
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(null);
      btns[mi]?.focus();
      return;
    }
    if (bi >= 0 && (e.key === "ArrowDown" || ((e.key === "Enter" || e.key === " ") && open !== menus[bi].id))) {
      e.preventDefault();
      openAt(bi);
      return;
    }
    if (bi >= 0 && !open && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      btns[(bi + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length]?.focus();
      return;
    }
    if (!open) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      openAt(mi + (e.key === "ArrowRight" ? 1 : -1));
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const list = items(open);
      const at = list.indexOf(document.activeElement as HTMLElement);
      const next =
        e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : e.key === "ArrowDown" ? at + 1 : (at < 0 ? 0 : at) - 1;
      list.at(next % list.length)?.focus();
    } else if (e.key === "Tab") {
      setOpen(null);
    }
  };

  return (
    <nav ref={rootRef} className="mac-menubar" aria-label="Menu bar" onKeyDown={onKey}>
      <ul className="mac-menubar__menus">
        {menus.map((m) => {
          const isOpen = open === m.id;
          return (
            <li key={m.id} className={`mac-menubar__menu mac-menubar__menu--${m.id}`}>
              <button
                type="button"
                className="mac-menubar__btn"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={`mac-menu-${m.id}`}
                aria-label={m.id === "owner" ? `${ownerName} menu` : undefined}
                onClick={() => setOpen(isOpen ? null : m.id)}
                onPointerEnter={() => open && !isOpen && setOpen(m.id)}
              >
                {m.id === "owner" ? <Monogram /> : m.label}
              </button>
              <div id={`mac-menu-${m.id}`} role="menu" aria-label={m.label} className="mac-menu" hidden={!isOpen}>
                {m.items.map((it, i) => {
                  if (it.kind === "sep") return <div key={i} role="separator" className="mac-menu__sep" />;
                  if (it.kind === "heading")
                    return (
                      <div key={i} role="presentation" className="mac-menu__heading">
                        {it.label}
                      </div>
                    );
                  if (it.kind === "action")
                    return (
                      <button
                        key={i}
                        type="button"
                        role="menuitem"
                        tabIndex={-1}
                        className="mac-menu__item"
                        onClick={() => {
                          setOpen(null);
                          it.run();
                        }}
                      >
                        {it.label}
                      </button>
                    );
                  return (
                    <Link
                      key={i}
                      href={it.href}
                      role="menuitem"
                      tabIndex={-1}
                      className="mac-menu__item"
                      aria-current={it.current ? "page" : undefined}
                      onClick={() => setOpen(null)}
                    >
                      {it.label}
                    </Link>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mac-menubar__status">
        {/* Slot for the SCENE agent's sound control (rendered elsewhere). */}
        <div className="mac-menubar__extras" id="mac-menubar-extras" />
        <Clock />
      </div>
    </nav>
  );
}

function DesktopIcons({ shortcuts }: Pick<ChromeProps, "shortcuts">) {
  return (
    <nav className="mac-desktop__icons" aria-label="Desktop">
      <ul>
        {shortcuts.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="mac-desk-icon">
              <img src={icon(s.icon)} alt="" width={64} height={64} draggable={false} />
              <span>{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const DOCK = APPS.filter((a) => "dock" in a && a.dock);
const MAG = 1.55; // max scale
const REACH = 150; // px influence radius

function Dock({ path }: { path: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [stack, setStack] = useState(false);
  const stackBtn = useRef<HTMLButtonElement>(null);
  const stackRef = useRef<HTMLLIElement>(null);
  const current = appForPath(path);
  const running = current && !DOCK.some((a) => a.id === current.id) ? current : null;

  const canMagnify = () =>
    document.documentElement.dataset.motion !== "reduce" &&
    matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches;

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !canMagnify()) return;
    listRef.current?.querySelectorAll<HTMLElement>("[data-dock-item]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const s = 1 + (MAG - 1) * Math.max(0, Math.cos(Math.min(d / REACH, 1) * (Math.PI / 2)));
      el.style.setProperty("--m", s.toFixed(3));
    });
  };
  const reset = () => listRef.current?.querySelectorAll<HTMLElement>("[data-dock-item]").forEach((el) => el.style.removeProperty("--m"));

  useEffect(() => {
    if (!stack) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!stackRef.current?.contains(e.target as Node)) setStack(false);
    };
    document.addEventListener("pointerdown", onDown);
    requestAnimationFrame(() => stackRef.current?.querySelector<HTMLElement>(".mac-stack a")?.focus());
    return () => document.removeEventListener("pointerdown", onDown);
  }, [stack]);

  const onStackKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setStack(false);
      stackBtn.current?.focus();
    }
  };

  const item = (a: (typeof APPS)[number], extra = "") => {
    const active = current?.id === a.id;
    return (
      <li key={a.id} className={`mac-dock__item ${extra}`} data-dock-item style={{ "--m": 1 } as CSSProperties}>
        <Link href={a.href} className="mac-dock__link" aria-label={a.label} aria-current={active ? "page" : undefined}>
          <img src={icon(a.icon)} alt="" draggable={false} />
          <span className="mac-dock__tip" aria-hidden="true">{a.label}</span>
          <span className="mac-dock__label" aria-hidden="true">{a.label}</span>
        </Link>
        {active ? <span className="mac-dock__dot" aria-hidden="true" /> : null}
      </li>
    );
  };

  return (
    <nav className="mac-dock" aria-label="Dock">
      <ul ref={listRef} className="mac-dock__list" onPointerMove={onMove} onPointerLeave={reset}>
        {DOCK.map((a) => item(a))}
        {running ? (
          <>
            <li className="mac-dock__sep mac-dock__sep--running" aria-hidden="true" />
            {item(running, "mac-dock__item--running")}
          </>
        ) : null}
        <li className="mac-dock__sep" aria-hidden="true" />
        <li ref={stackRef} className="mac-dock__item mac-dock__item--stack" data-dock-item onKeyDown={onStackKey}>
          <button
            ref={stackBtn}
            type="button"
            className="mac-dock__link"
            aria-label="All sections"
            aria-expanded={stack}
            aria-controls="mac-stack"
            onClick={() => setStack((v) => !v)}
          >
            <img src={icon("apps")} alt="" draggable={false} />
            <span className="mac-dock__tip" aria-hidden="true">Applications</span>
            <span className="mac-dock__label" aria-hidden="true">More</span>
          </button>
          <div id="mac-stack" className="mac-stack" role="dialog" aria-label="All sections" hidden={!stack}>
            <div className="mac-stack__head">
              <span>Applications</span>
              <button type="button" className="mac-stack__close" onClick={() => setStack(false)} aria-label="Close">
                Done
              </button>
            </div>
            {GROUPS.map(([g, name]) => (
              <section key={g} className="mac-stack__group" aria-label={name}>
                <h2>{name}</h2>
                <ul>
                  {APPS.filter((a) => a.group === g).map((a) => (
                    <li key={a.id}>
                      <Link href={a.href} onClick={() => setStack(false)} aria-current={current?.id === a.id ? "page" : undefined}>
                        <img src={icon(a.icon)} alt="" width={56} height={56} draggable={false} />
                        <span>{a.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </li>
      </ul>
    </nav>
  );
}

function Routed(props: ChromeProps & { path?: string }) {
  const routerPath = usePathname();
  return <MacDesktop {...props} path={props.path ?? routerPath ?? "/"} />;
}

function MacDesktop({ shortcuts, ownerName, path: p }: ChromeProps & { path: string }) {
  return (
    <div className="mac-only mac-desktop" data-path={p === "/" ? "home" : "app"}>
      <div className="mac-wallpaper" aria-hidden="true" />
      <MenuBar path={p} ownerName={ownerName} />
      <DesktopIcons shortcuts={shortcuts} />
      <Dock path={p} />
    </div>
  );
}

/** `path` is optional and only used where no router context exists (tests/harness).
 *  usePathname() is runtime data under cacheComponents, so it sits behind Suspense (static desktop as fallback). */
export function MacChrome(props: ChromeProps & { path?: string }) {
  return (
    <Suspense fallback={<MacDesktop {...props} path="/" />}>
      <Routed {...props} />
    </Suspense>
  );
}
