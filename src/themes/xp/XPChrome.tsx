"use client";
import { BASE } from "@/lib/site";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { APPS, appForPath, type ChromeProps } from "@/themes/contract";
import { usePrefs } from "@/lib/prefs";
import { play } from "@/audio";

const icon = (key: string) => `${BASE}/icons/xp/${key}.svg`;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Windows XP desktop: wallpaper, icons, taskbar, Start menu. `path` overrides usePathname (static harness).
 *  usePathname() is runtime data under cacheComponents, so it sits behind Suspense (static desktop as fallback). */
export function XPChrome(props: ChromeProps & { path?: string }) {
  return (
    <Suspense fallback={<XPDesktop {...props} pathname="/" />}>
      <Routed {...props} />
    </Suspense>
  );
}

function Routed(props: ChromeProps & { path?: string }) {
  const routed = usePathname();
  return <XPDesktop {...props} pathname={props.path ?? routed ?? "/"} />;
}

function XPDesktop({ shortcuts, ownerName, pathname }: ChromeProps & { pathname: string }) {
  const current = appForPath(pathname);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const startRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const setEnv = usePrefs((s) => s.setEnv);

  // Close on navigation.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      startRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !startRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const toggle = () => {
    play("click");
    setOpen((o) => !o);
  };
  const close = () => setOpen(false);

  const pro = APPS.filter((a) => a.group === "professional");
  const [pinned, rest] = [pro.slice(0, 2), pro.slice(2)];
  const intel = APPS.filter((a) => a.group === "intellectual");
  const personal = APPS.filter((a) => a.group === "personal");

  const item = (a: (typeof APPS)[number], big = false) => (
    <li key={a.id}>
      <Link href={a.href} className={big ? "xp-sm__item xp-sm__item--big" : "xp-sm__item"} onClick={close}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon(a.icon)} alt="" width={big ? 32 : 24} height={big ? 32 : 24} />
        <span>
          {big ? <b>{a.label}</b> : a.label}
          {big ? <small>{a.xp === "WordPad" ? "Document" : a.xp}</small> : null}
        </span>
      </Link>
    </li>
  );

  return (
    <div className="xp-only xp-desktop">
      <div className="xp-wallpaper" aria-hidden="true" />

      <nav className="xp-icons" aria-label="Desktop">
        <ul>
          {shortcuts.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="xp-icon" data-txt={s.label.endsWith(".txt") || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={icon(s.icon)} alt="" width={32} height={32} />
                <span>{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div ref={menuRef} id={menuId} className="xp-startmenu" hidden={!open}>
        <div className="xp-sm__header">
          <span className="xp-sm__avatar" aria-hidden="true">
            {initials(ownerName)}
          </span>
          <span className="xp-sm__owner">{ownerName}</span>
        </div>
        <div className="xp-sm__cols">
          <nav className="xp-sm__left" aria-label="Professional">
            <ul>{pinned.map((a) => item(a, true))}</ul>
            <hr />
            <ul>{rest.map((a) => item(a))}</ul>
          </nav>
          <nav className="xp-sm__right" aria-label="Intellectual and personal">
            <p className="xp-sm__group">Intellectual</p>
            <ul>{intel.map((a) => item(a))}</ul>
            <hr />
            <p className="xp-sm__group">Personal</p>
            <ul>{personal.map((a) => item(a))}</ul>
          </nav>
        </div>
        <div className="xp-sm__footer">
          <Link href="/" className="xp-sm__foot xp-sm__foot--desk" onClick={close}>
            <span aria-hidden="true" />
            Show Desktop
          </Link>
          <button
            type="button"
            className="xp-sm__foot xp-sm__foot--next"
            onClick={() => {
              close();
              play("env-switch");
              setEnv("mac");
            }}
          >
            <span aria-hidden="true" />
            Fast-forward to today
          </button>
        </div>
      </div>

      <div className="xp-taskbar">
        <button
          ref={startRef}
          type="button"
          className="xp-start"
          title="Open the site menu: pages, projects and writing"
          aria-expanded={open}
          aria-controls={menuId}
          aria-haspopup="true"
          onClick={toggle}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/xp/start-logo.svg`} alt="" width={20} height={20} />
          <span>start</span>
        </button>
        <div className="xp-tasks">
          {current ? (
            <Link href={current.href} className="xp-task" aria-current="page">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon(current.icon)} alt="" width={16} height={16} />
              <span>{current.label}</span>
            </Link>
          ) : null}
        </div>
        <div className="xp-tray">
          {/* reserved: SCENE sound control may be placed here */}
          <span className="xp-tray__slot" data-slot="sound" />
          <Clock />
        </div>
      </div>
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <time className="xp-clock" dateTime={now?.toISOString()} title={now?.toLocaleDateString(undefined, { dateStyle: "full" })}>
      {now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
    </time>
  );
}
