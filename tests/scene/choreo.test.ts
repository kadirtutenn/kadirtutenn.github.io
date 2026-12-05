import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createIntroMachine, type IntroState } from "@/scene/machine";
import { durations, slotGeometry, welcomeLines, welcomeMs, SPEC_WELCOME, pushTransform } from "@/scene/choreo";

const D = { accepted: 100, booting: 200, welcome: 300, transition: 400 };

describe("intro machine", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("runs the full timed sequence exactly once", () => {
    const seen: IntroState[] = [];
    const m = createIntroMachine(D, (s) => seen.push(s));
    m.send("TRIGGER");
    expect(m.auto).toBe(true);
    m.send("SWIPED");
    m.send("SWIPED"); // double-fire ignored
    m.send("TRIGGER");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual(["swiping", "accepted", "booting", "welcome", "transition", "done"]);
  });

  it("release returns a manual drag to idle, but not an auto swipe", () => {
    const m = createIntroMachine(D, () => {});
    m.send("GRAB");
    expect(m.send("RELEASE")).toBe(true);
    expect(m.state).toBe("idle");
    m.send("TRIGGER");
    expect(m.send("RELEASE")).toBe(false);
    expect(m.state).toBe("swiping");
  });

  it("SKIP jumps to done from anywhere and done is terminal", () => {
    const m = createIntroMachine(D, () => {});
    m.send("GRAB");
    m.send("SWIPED");
    m.send("SKIP");
    expect(m.state).toBe("done");
    expect(m.send("GRAB")).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(m.state).toBe("done");
  });
});

describe("choreo helpers", () => {
  it("welcomeLines falls back to the spec copy", () => {
    expect(welcomeLines(undefined)).toBe(SPEC_WELCOME);
    expect(welcomeLines(["", " "])).toBe(SPEC_WELCOME);
    expect(welcomeLines(["a", 2])).toEqual(["a", "2"]);
  });
  it("reduced durations are shorter; welcome time scales with text", () => {
    const l = ["hello", "world"];
    expect(durations(l, true).transition).toBeLessThan(durations(l, false).transition);
    expect(welcomeMs(["x".repeat(50)])).toBeGreaterThan(welcomeMs(["x"]));
  });
  it("slot geometry orders entry < accept and push covers the viewport", () => {
    const g = slotGeometry({ x: 100, y: 100, w: 300, h: 160 }, { w: 120, h: 70 });
    expect(g.entryLeft).toBeLessThan(g.acceptLeft);
    const t = pushTransform({ x: 10, y: 10, w: 100, h: 80 }, 1000, 800);
    expect(t.s * 100).toBeGreaterThanOrEqual(1000);
  });
});

import { dropAccepted } from "@/scene/choreo";

describe("drop acceptance", () => {
  const g = slotGeometry({ x: 100, y: 100, w: 300, h: 160 }, { w: 120, h: 70 });
  it("accepts a release inside the slot with the card centre between the channel ends", () => {
    expect(dropAccepted(g, { x: g.chL + 20, w: 120 }, true)).toBe(true);
    expect(dropAccepted(g, { x: g.chR - 120, w: 120 }, true)).toBe(true);
  });
  it("rejects releases outside the slot or with the centre off the channel", () => {
    expect(dropAccepted(g, { x: g.chL + 20, w: 120 }, false)).toBe(false);
    expect(dropAccepted(g, { x: g.chL - 120, w: 120 }, true)).toBe(false);
    expect(dropAccepted(g, { x: g.chR, w: 120 }, true)).toBe(false);
  });
});
