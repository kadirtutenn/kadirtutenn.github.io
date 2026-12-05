import { getSetting } from "@/content/queries";
import { APPS, type Shortcut } from "@/themes/contract";
import { XPChrome } from "@/themes/xp/XPChrome";
import { MacChrome } from "@/themes/mac/MacChrome";
import { EnvSwitch } from "@/scene/EnvSwitch";

/** Public shell (owner: lead). Both chromes render; CSS shows one. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [desktop, profile, seo] = await Promise.all([getSetting("desktop"), getSetting("profile"), getSetting("seo")]);
  const configured = (desktop.shortcuts as { label: string; value: string }[] | undefined) ?? [];
  const shortcuts: Shortcut[] = configured.length
    ? configured.map((s) => ({ label: s.label, href: s.value, icon: APPS.find((a) => a.href === s.value)?.icon ?? "file" }))
    : APPS.map((a) => ({ label: a.label, href: a.href, icon: a.icon }));
  const ownerName = String(profile.name ?? "Abdulkadir Tüten");
  const chrome = { shortcuts, ownerName, siteName: String(seo.siteName ?? ownerName) };
  return (
    <div className="site">
      <a href="#content" className="sr-only-focusable skip-link">Skip to content</a>
      <XPChrome {...chrome} />
      <MacChrome {...chrome} />
      <EnvSwitch />
      <div className="site__windows">{children}</div>
    </div>
  );
}
