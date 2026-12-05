export const dynamic = "force-static";
import { getSetting } from "@/content/queries";
import { ogCard } from "@/marketing/og";

export const alt = "Portfolio — products, research and writing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const profile = await getSetting("profile");
  return ogCard({
    label: "Portfolio",
    title: String(profile.name || "Abdulkadir Tüten"),
    meta: [String(profile.headline || ""), "Products · Research · Writing"],
  });
}
