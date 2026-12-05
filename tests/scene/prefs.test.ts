import { beforeAll, beforeEach, expect, it } from "vitest";
// no jsdom installed: minimal DOM/localStorage stubs (set before the store is created)
const store = new Map<string, string>();
const dataset: Record<string, string> = {};
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) },
  document: { documentElement: { dataset } },
});
let usePrefs: typeof import("@/lib/prefs").usePrefs;
beforeAll(async () => {
  usePrefs = (await import("@/lib/prefs")).usePrefs;
});
beforeEach(() => store.clear());

it("setEnv updates html dataset; volume clamps; intro flags sync", () => {
  const s = usePrefs.getState();
  s.setEnv("mac");
  expect(document.documentElement.dataset.env).toBe("mac");
  s.setVolume(5);
  expect(usePrefs.getState().volume).toBe(1);
  s.setVolume(-1);
  expect(usePrefs.getState().volume).toBe(0);
  s.completeIntro();
  expect(document.documentElement.dataset.intro).toBe("done");
  expect(usePrefs.getState().introDone).toBe(true);
  s.replayIntro();
  expect(document.documentElement.dataset.intro).toBe("pending");
});
