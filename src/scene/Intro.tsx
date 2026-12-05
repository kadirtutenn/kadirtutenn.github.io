import { getSetting } from "@/content/queries";
import { welcomeLines } from "./choreo";
import { IntroGate } from "./IntroGate";

/** Server wrapper: reads the profile + homepage settings and hands them to the client scene. */
export async function Intro() {
  const [profile, homepage] = await Promise.all([getSetting("profile"), getSetting("homepage")]);
  return (
    <IntroGate
      name={String(profile.name || "Abdulkadir Tüten")}
      headline={String(profile.headline ?? "")}
      lines={welcomeLines(homepage.welcome)}
    />
  );
}
