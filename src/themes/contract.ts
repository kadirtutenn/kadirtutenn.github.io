/**
 * THEME CONTRACT — shared by the XP and macOS presentation themes.
 *
 * Rendering model (do not change without the lead):
 *  - <html data-env="xp|mac"> is set before paint by the bootstrap script in
 *    src/app/layout.tsx (from localStorage "pf-prefs") and kept in sync by
 *    usePrefs(). Themes are switched by CSS: everything XP-only carries
 *    className "xp-only", everything mac-only "mac-only" (see tokens.css).
 *  - BOTH chromes are server-rendered on every public page; CSS hides one.
 *    Switching environment therefore never changes the URL or remounts content.
 *  - Every public route renders exactly ONE <AppWindow app=... title=...>
 *    (src/components/AppWindow.tsx). Page content is rendered once inside it.
 *    "/" renders the empty desktop (+ intro for first visits).
 *  - Closing/minimizing a window navigates to "/".
 */

export type Group = "professional" | "intellectual" | "personal";

/** macOS app metaphor that frames a section. */
export type MacApp = "Finder" | "Preview" | "Maps" | "News" | "Notes" | "Terminal" | "Safari" | "TextEdit" | "Contacts";
/** XP program metaphor that frames a section. */
export type XpApp = "Explorer" | "Notepad" | "InternetExplorer" | "WordPad" | "Paint" | "CommandPrompt" | "MyComputer";

export interface AppDef {
  id: AppId;
  label: string;
  href: string;
  group: Group;
  /** icon key: file in public/icons/{xp|mac}/{icon}.svg — owned by each theme */
  icon: string;
  xp: XpApp;
  mac: MacApp;
  /** pinned to mac Dock / XP quick launch */
  dock?: boolean;
}

export const APPS = [
  { id: "about", label: "About Me", href: "/about", group: "professional", icon: "about", xp: "WordPad", mac: "Contacts", dock: true },
  { id: "resume", label: "Resume", href: "/resume", group: "professional", icon: "resume", xp: "WordPad", mac: "Preview", dock: true },
  { id: "experience", label: "Experience", href: "/experience", group: "professional", icon: "experience", xp: "Explorer", mac: "Finder" },
  { id: "education", label: "Education", href: "/education", group: "professional", icon: "education", xp: "Explorer", mac: "Finder" },
  { id: "stack", label: "Tech Stack", href: "/tech-stack", group: "professional", icon: "stack", xp: "MyComputer", mac: "Terminal" },
  { id: "projects", label: "Projects", href: "/projects", group: "professional", icon: "projects", xp: "Explorer", mac: "Finder", dock: true },
  { id: "opensource", label: "Open Source", href: "/open-source", group: "professional", icon: "opensource", xp: "Explorer", mac: "Finder" },
  { id: "journal", label: "Journal", href: "/journal", group: "intellectual", icon: "journal", xp: "InternetExplorer", mac: "News", dock: true },
  { id: "lab", label: "AI Lab", href: "/lab", group: "intellectual", icon: "lab", xp: "CommandPrompt", mac: "Terminal", dock: true },
  { id: "ideas", label: "Ideas", href: "/ideas", group: "intellectual", icon: "ideas", xp: "Notepad", mac: "Notes" },
  { id: "bookmarks", label: "Bookmarks", href: "/bookmarks", group: "intellectual", icon: "bookmarks", xp: "InternetExplorer", mac: "Safari" },
  { id: "now", label: "Now", href: "/now", group: "intellectual", icon: "now", xp: "Notepad", mac: "Notes", dock: true },
  { id: "places", label: "Places", href: "/places", group: "personal", icon: "places", xp: "Explorer", mac: "Maps", dock: true },
  { id: "interests", label: "Interests", href: "/interests", group: "personal", icon: "interests", xp: "Explorer", mac: "Finder" },
  { id: "story", label: "Where it all started.txt", href: "/journal/my-first-computer-ran-windows-xp", group: "personal", icon: "story", xp: "Notepad", mac: "TextEdit" },
] as const satisfies readonly (Omit<AppDef, "id"> & { id: string })[];

export type AppId = (typeof APPS)[number]["id"];
export const appById = (id: AppId) => APPS.find((a) => a.id === id)!;
export const appForPath = (path: string) =>
  [...APPS].sort((a, b) => b.href.length - a.href.length).find((a) => path === a.href || path.startsWith(a.href + "/"));

export interface Shortcut {
  label: string;
  href: string;
  icon: string;
}

/** Props every chrome receives (from src/app/(site)/layout.tsx). */
export interface ChromeProps {
  shortcuts: Shortcut[];
  siteName: string;
  ownerName: string;
}

/** Title bar rendered inside AppWindow. Each theme implements one. */
export interface TitleBarProps {
  app: AppId;
  title: string;
  /** href for the close/minimize buttons (always "/") */
  closeHref: string;
}

/** Optional per-window toolbar content (address bar, Finder toolbar...). */
export interface WindowToolbarProps {
  app: AppId;
  path: string;
}
