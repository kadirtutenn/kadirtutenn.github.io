import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { Doc, DocHeader } from "@/components/content/Page";

/** 404 inside the desktop shell: one window, per the window contract. */
export function NotFoundWindow() {
  return (
    <AppWindow app="ideas" path="/404" title="Not found">
      <Doc>
        <DocHeader title="Page not found" lede="Nothing lives at this address." />
        <p>
          <Link href="/">Back to the desktop</Link>
        </p>
      </Doc>
    </AppWindow>
  );
}

export default NotFoundWindow;
