import { Intro } from "@/scene/Intro";

/** "/" = empty desktop. The intro overlays it for first-time visitors only. */
export default function Home() {
  return (
    <>
      <main id="content" tabIndex={-1}>
        <h1 className="sr-only-focusable">Abdulkadir Tüten — personal archive</h1>
      </main>
      <Intro />
    </>
  );
}
