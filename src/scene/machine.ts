/**
 * Intro state machine (pure, framework-free → unit-tested in tests/scene).
 *
 *   idle ──GRAB──▶ swiping ──SWIPED──▶ accepted ─▶ booting ─▶ welcome ─▶ transition ─▶ done
 *    ▲               │                   (timed)    (timed)    (timed)     (timed)
 *    └───RELEASE─────┘
 *   idle ──TRIGGER (scroll / click / Enter)──▶ swiping(auto) ──SWIPED──▶ …
 *   any ──SKIP──▶ done
 *
 * The sequence after `accepted` is timer-driven and can only be entered once,
 * so it runs exactly once whichever trigger fires first (or fires twice).
 */
export type IntroState = "idle" | "swiping" | "accepted" | "booting" | "welcome" | "transition" | "done";
export type IntroEvent = "GRAB" | "RELEASE" | "TRIGGER" | "SWIPED" | "SKIP";

export type Durations = Record<"accepted" | "booting" | "welcome" | "transition", number>;

const TIMED: Partial<Record<IntroState, { next: IntroState; key: keyof Durations }>> = {
  accepted: { next: "booting", key: "accepted" },
  booting: { next: "welcome", key: "booting" },
  welcome: { next: "transition", key: "welcome" },
  transition: { next: "done", key: "transition" },
};

export interface IntroMachine {
  readonly state: IntroState;
  /** true while the card is being moved by the machine (scroll / click / key), not the user's finger */
  readonly auto: boolean;
  /** returns true if the event changed state */
  send(e: IntroEvent): boolean;
  dispose(): void;
}

export function createIntroMachine(durations: Durations, onChange: (s: IntroState, auto: boolean) => void): IntroMachine {
  let state: IntroState = "idle";
  let auto = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const go = (next: IntroState) => {
    clearTimeout(timer);
    state = next;
    const t = TIMED[next];
    if (t) timer = setTimeout(() => go(t.next), durations[t.key]);
    onChange(state, auto);
  };

  return {
    get state() {
      return state;
    },
    get auto() {
      return auto;
    },
    send(e) {
      if (state === "done") return false;
      if (e === "SKIP") return go("done"), true;
      if (state === "idle" && (e === "GRAB" || e === "TRIGGER")) return (auto = e === "TRIGGER"), go("swiping"), true;
      if (state === "swiping" && e === "RELEASE" && !auto) return go("idle"), true;
      if (state === "swiping" && e === "SWIPED") return go("accepted"), true;
      return false;
    },
    dispose() {
      clearTimeout(timer);
    },
  };
}
