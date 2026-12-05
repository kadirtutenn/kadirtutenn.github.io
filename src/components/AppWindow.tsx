import type { ReactNode } from "react";
import { appById, type AppId } from "@/themes/contract";
import { XPTitleBar, XPToolbar } from "@/themes/xp/XPWindowParts";
import { MacTitleBar, MacToolbar } from "@/themes/mac/MacWindowParts";

/**
 * WINDOW CONTRACT (owner: lead). Exactly one per public route.
 * Content is rendered ONCE; each theme contributes its own title bar /
 * toolbar (hidden by CSS for the other env) and styles `.app-window`
 * via [data-env] [data-app] selectors in its stylesheet.
 *
 * `sidebar` is optional navigation (Finder sidebar / Explorer task pane).
 */
export function AppWindow({
  app,
  title,
  path,
  sidebar,
  children,
}: {
  app: AppId;
  title?: string;
  path: string;
  sidebar?: ReactNode;
  children: ReactNode;
}) {
  const def = appById(app);
  const t = title ?? def.label;
  return (
    <section className="app-window" data-app={app} data-xp={def.xp} data-mac={def.mac} aria-labelledby="window-title">
      <XPTitleBar app={app} title={t} closeHref="/" />
      <MacTitleBar app={app} title={t} closeHref="/" />
      <XPToolbar app={app} path={path} />
      <MacToolbar app={app} path={path} />
      <div className="app-window__body">
        {sidebar ? <nav className="app-window__sidebar" aria-label={`${def.label} navigation`}>{sidebar}</nav> : null}
        <main id="content" className="app-window__content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </section>
  );
}
