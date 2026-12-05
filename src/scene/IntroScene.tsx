"use client";
/**
 * Opening scene: desk → card through reader → monitor on → boot → typed welcome
 * → camera pushes into the screen → desktop. All triggers (drag, swipe, scroll,
 * click/tap, Enter/Space) funnel into one state machine, so the sequence after
 * acceptance runs exactly once. The card is decorative — never authentication.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPE } from "react";
import { usePrefs } from "@/lib/prefs";
import { play, unlockAudio } from "@/audio";
import { createIntroMachine, type IntroMachine, type IntroState } from "./machine";
import { dropAccepted, durations, ease, pushTransform, slotGeometry, TYPE } from "./choreo";
import {
  AIO_GLASS,
  AioBody,
  AioGlare,
  CRT_GLASS,
  CrtBody,
  CrtGlare,
  MacKeyboard,
  MacMouse,
  READER_MAC,
  READER_XP,
  ReaderBack,
  ReaderFront,
  Tower,
  XpKeyboard,
  XpMouse,
} from "./hardware";

export interface IntroProps {
  name: string;
  headline: string;
  lines: string[];
}

interface Pose {
  x: number; // card left (stage px)
  b: number; // card bottom (stage px)
  up: number; // 0 lying on the desk … 1 standing
  rz: number; // deg
  lift: number; // 0 on desk … 1 carried
  slot: boolean; // inside the reader channel (drawn behind the front lip)
}

const glassStyle = (g: { x: number; y: number; w: number; h: number; vbW: number; vbH: number }): CSSProperties => ({
  left: `${(g.x / g.vbW) * 100}%`,
  top: `${(g.y / g.vbH) * 100}%`,
  width: `${(g.w / g.vbW) * 100}%`,
  height: `${(g.h / g.vbH) * 100}%`,
});

function Screen({ kind, name, typed }: { kind: "crt" | "lcd"; name: string; typed: string }) {
  return (
    <div className={`screen screen--${kind}`} style={glassStyle(kind === "crt" ? CRT_GLASS : AIO_GLASS)}>
      <div className="screen__img">
        <div className="screen__boot">
          {kind === "crt" ? (
            <>
              <p className="boot-xp__name">{name}</p>
              <p className="boot-xp__sub">personal archive</p>
              <div className="boot-xp__bar" aria-hidden>
                <span />
                <span />
                <span />
              </div>
            </>
          ) : (
            <>
              <svg className="boot-mac__mark" viewBox="0 0 40 40" aria-hidden>
                <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="20" cy="20" r="5.5" fill="currentColor" />
              </svg>
              <div className="boot-mac__bar" aria-hidden>
                <span />
              </div>
            </>
          )}
        </div>
        <pre className="screen__term" aria-hidden>
          {typed}
          <span className="screen__cursor" />
        </pre>
      </div>
      {kind === "crt" && <div className="screen__beam" />}
    </div>
  );
}

export function IntroScene({ name, headline, lines, active }: IntroProps & { active: boolean }) {
  const [phase, setPhase] = useState<IntroState>("idle");
  const [reading, setReading] = useState(false);
  const [chars, setChars] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const hit = useRef<HTMLButtonElement>(null);
  const machine = useRef<IntroMachine | null>(null);
  const pose = useRef<Pose | null>(null);
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; ob: number; moved: boolean; lx: number; lt: number; vx: number; entry: number; sound: boolean } | null>(null);
  const suppressClick = useRef(false);
  const reduced = useRef(false);
  const text = useMemo(() => lines.join("\n"), [lines]);

  /* ── geometry (stage px; offset* ignore transforms) ── */
  const geo = () => {
    const c = card.current!;
    const r = hit.current!;
    const rest = { x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight };
    const slot = slotGeometry({ x: r.offsetLeft, y: r.offsetTop, w: r.offsetWidth, h: r.offsetHeight }, rest);
    return { rest, ...slot };
  };
  const restPose = (): Pose => {
    const { rest } = geo();
    return { x: rest.x, b: rest.y + rest.h, up: 0, rz: -6, lift: 0, slot: false };
  };
  const apply = (p: Pose) => {
    pose.current = p;
    const c = card.current;
    const s = shadow.current;
    if (!c || !s) return;
    const { rest } = geo();
    const dx = p.x - rest.x;
    const dy = p.b - (rest.y + rest.h);
    c.style.transform = `translate3d(${dx}px,${dy}px,0) rotateZ(${p.rz}deg) perspective(900px) rotateX(${(1 - p.up) * 40}deg) scale(${1 + p.lift * 0.03})`;
    c.classList.toggle("is-slot", p.slot);
    c.classList.toggle("is-up", p.up > 0.5);
    // shadow falls on the desk below the card: further + softer the higher it is carried
    const air = p.lift * rest.h * 0.55;
    s.style.transform = `translate3d(${dx + p.lift * rest.w * 0.1}px,${dy + air}px,0) rotateZ(${p.rz}deg) scaleY(${0.34 + 0.08 * p.lift})`;
    s.style.filter = `blur(${2 + p.lift * 14}px)`;
    s.style.opacity = String(p.slot ? 0 : 0.42 - p.lift * 0.24);
  };
  const tween = (to: Partial<Pose>, ms: number, fn = ease.outCubic) =>
    new Promise<void>((done) => {
      const from = pose.current ?? restPose();
      const target = { ...from, ...to };
      if (reduced.current || ms <= 0) return apply(target), done();
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / ms);
        const e = fn(k);
        apply({
          x: from.x + (target.x - from.x) * e,
          b: from.b + (target.b - from.b) * e,
          up: from.up + (target.up - from.up) * e,
          rz: from.rz + (target.rz - from.rz) * e,
          lift: from.lift + (target.lift - from.lift) * e,
          slot: k < 1 ? (to.slot === false ? from.slot : target.slot) : target.slot,
        });
        if (k < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });

  /* ── the one sequence ── */
  useEffect(() => {
    if (!active) return;
    (window as unknown as { __introLive?: boolean }).__introLive = true;
    reduced.current = document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const env = () => usePrefs.getState().env;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    const m = createIntroMachine(durations(lines, reduced.current), (s) => {
      setPhase(s);
      if (s === "accepted") {
        setReading(false);
        play("reader-accept");
        if (env() === "xp") later(300, () => play("fan-disk"));
        if (!reduced.current) later(260, () => void tween({ b: geo().clear - 4, lift: 1 }, 240).then(() => tween({ ...restPose(), slot: false }, 560, ease.inOutCubic)));
      }
      if (s === "booting") {
        if (env() === "xp") play("crt-on"), play("hum-start");
        else later(250, () => play("startup-mac"));
      }
      if (s === "transition") {
        if (env() === "xp") play("startup-xp");
        const scr = root.current?.querySelector<HTMLElement>(`.rig--${env()} .screen`);
        if (scr && camera.current && !reduced.current) {
          const r = scr.getBoundingClientRect();
          const { s: k, tx, ty } = pushTransform({ x: r.left, y: r.top, w: r.width, h: r.height }, innerWidth, innerHeight);
          camera.current.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${k})`;
        }
      }
      if (s === "done") {
        play("hum-stop");
        later(320, finish);
      }
    });
    machine.current = m;
    apply(restPose());
    const onResize = () => pose.current && !pose.current.lift && apply(restPose());
    const onKey = (e: KeyboardEvent) => {
      root.current?.classList.add("kbd");
      if (e.key === "Escape") return void skip();
      if (e.key === "ArrowDown" || e.key === "PageDown") e.preventDefault(), trigger();
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 4) trigger();
    };
    const el = root.current!;
    addEventListener("resize", onResize);
    addEventListener("keydown", onKey);
    el.addEventListener("wheel", onWheel, { passive: false });
    // keep the desktop underneath out of the tab order while the intro is up
    const inert = [...document.querySelectorAll<HTMLElement>(".site > *:not(.site__windows):not(.envswitch)"), ...[...(el.parentElement?.children ?? [])].filter((n) => n !== el)] as HTMLElement[];
    inert.forEach((n) => (n.inert = true));
    card.current?.focus({ preventScroll: true });
    return () => {
      m.dispose();
      timers.forEach(clearTimeout);
      removeEventListener("resize", onResize);
      removeEventListener("keydown", onKey);
      el.removeEventListener("wheel", onWheel);
      inert.forEach((n) => (n.inert = false));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  /* ── typed welcome ── */
  useEffect(() => {
    if (phase !== "welcome") return;
    if (reduced.current) return void setChars(text.length);
    let n = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      n++;
      setChars(n);
      const ch = text[n - 1];
      if (ch && ch !== " " && ch !== "\n") play("type-key");
      if (n < text.length) t = setTimeout(tick, text[n] === "\n" ? TYPE.LINE_PAUSE : TYPE.CHAR_MIN + Math.random() * (TYPE.CHAR_MAX - TYPE.CHAR_MIN));
    };
    t = setTimeout(tick, 120);
    return () => clearTimeout(t);
  }, [phase, text]);

  function finish() {
    usePrefs.getState().completeIntro();
    const target =
      document.querySelector<HTMLElement>("[data-desktop-focus]") ??
      [...document.querySelectorAll<HTMLElement>(".site a[href], .site button")].find((n) => !n.closest(".intro, .envswitch, .skip-link") && n.offsetParent !== null);
    target?.focus({ preventScroll: true });
  }

  function skip() {
    machine.current?.send("SKIP");
  }

  /** scroll / click / tap / Enter / Space: the machine animates the swipe itself */
  async function trigger() {
    unlockAudio();
    const m = machine.current;
    if (!m || !m.send("TRIGGER")) return;
    const g = geo();
    if (reduced.current) {
      card.current?.classList.add("is-fading");
      await new Promise((r) => setTimeout(r, 160));
      apply({ x: g.acceptLeft, b: g.floor, up: 1, rz: 0, lift: 1, slot: true });
      card.current?.classList.remove("is-fading");
      setReading(true);
      setTimeout(() => m.send("SWIPED"), 220);
      return;
    }
    play("card-pickup");
    await tween({ x: g.entryLeft - g.rest.w * 0.06, b: g.clear - g.rest.h * 0.12, up: 1, rz: -1.5, lift: 1, slot: false }, 460, ease.outCubic);
    await tween({ x: g.entryLeft, b: g.floor, rz: 0, slot: true }, 170, ease.inQuad);
    setReading(true);
    play("card-swipe", { dur: 0.52 });
    await tween({ x: g.acceptLeft }, 540, ease.inOutSine);
    m.send("SWIPED");
  }

  /* ── direct manipulation ── */
  const toStage = (e: { clientX: number; clientY: number }) => {
    const s = stage.current!;
    const r = s.getBoundingClientRect();
    const k = s.offsetWidth / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };

  function onCardDown(e: RPE<HTMLButtonElement>) {
    if (machine.current?.state !== "idle" || e.button > 0) return;
    unlockAudio();
    const p = toStage(e);
    const cur = pose.current ?? restPose();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, sx: p.x, sy: p.y, ox: p.x - cur.x, ob: cur.b - p.y, moved: false, lx: p.x, lt: e.timeStamp, vx: 0, entry: NaN, sound: false };
  }

  function onCardMove(e: RPE<HTMLButtonElement>) {
    const d = drag.current;
    const m = machine.current;
    if (!d || d.id !== e.pointerId || !m) return;
    const p = toStage(e);
    if (!d.moved) {
      if (Math.hypot(p.x - d.sx, p.y - d.sy) < 6) return;
      d.moved = true;
      if (!m.send("GRAB")) return;
      play("card-pickup");
      // the card stands up when lifted: hold it a little above its bottom edge
      d.ob = Math.max(d.ob, card.current!.offsetHeight * 0.35);
    }
    if (m.state !== "swiping") return;
    const g = geo();
    const dt = Math.max(1, e.timeStamp - d.lt);
    d.vx = d.vx * 0.6 + (((p.x - d.lx) / dt) * 1000) * 0.4;
    d.lx = p.x;
    d.lt = e.timeStamp;
    const cur = pose.current!;
    let x = p.x - d.ox;
    let b = p.y + d.ob;
    const right = x + g.rest.w;
    let slot = cur.slot;
    if (!slot && right > g.chL && x < g.chR && b > g.floor - g.rest.h * 0.6 && b < g.floor + g.rest.h * 0.7) slot = true;
    if (slot && (b < g.floor - g.rest.h * 0.8 || right < g.chL)) slot = false;
    if (slot) {
      b = g.floor;
      if (Number.isNaN(d.entry)) d.entry = x;
      if (!d.sound && x - d.entry > 6 && d.vx > 60) {
        d.sound = true;
        play("card-swipe", { dur: (g.acceptLeft - x) / d.vx });
      }
    } else d.entry = NaN;
    if (slot !== reading) setReading(slot);
    const rz = slot ? 0 : Math.max(-7, Math.min(7, d.vx * 0.006));
    x = Math.max(-g.rest.w * 0.5, x);
    apply({ x, b, up: 1, rz, lift: 1, slot });
    if (slot && x >= g.acceptLeft && x - d.entry >= (g.chR - g.chL) * 0.45) {
      drag.current = null;
      suppressClick.current = true;
      card.current?.releasePointerCapture(e.pointerId);
      m.send("SWIPED");
    }
  }

  function onCardUp(e: RPE<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return; // a tap: the click handler triggers the auto swipe
    suppressClick.current = true;
    const m = machine.current;
    const g = geo();
    const cur = pose.current;
    if (m?.state === "swiping" && cur && dropAccepted(g, { x: cur.x, w: g.rest.w }, cur.slot)) {
      // dropped in the slot: finish the swipe for the visitor
      play("card-swipe", { dur: 0.3 });
      void tween({ x: Math.max(cur.x, g.acceptLeft), b: g.floor }, 300, ease.inOutSine).then(() => m.send("SWIPED"));
      return;
    }
    if (m?.send("RELEASE")) {
      setReading(false);
      const lifted = pose.current?.slot ? tween({ b: geo().clear - 4 }, 160) : Promise.resolve();
      void lifted.then(() => tween({ ...restPose(), slot: false }, 520, ease.inOutCubic)).then(() => play("click"));
    }
  }

  function onCardClick() {
    if (suppressClick.current) return void (suppressClick.current = false);
    void trigger();
  }

  /* stage swipe-up / swipe-across on touch screens (outside the card) */
  const stageSwipe = useRef<{ x: number; y: number } | null>(null);

  const typed = text.slice(0, chars);
  const liveLines = (phase === "welcome" ? typed.split("\n").slice(0, -1) : phase === "transition" ? lines : []).filter(Boolean);
  return (
    <div
      ref={root}
      className="intro"
      data-phase={phase}
      data-reading={reading || undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Opening scene"
      onPointerDown={(e) => {
        unlockAudio();
        if (e.target === e.currentTarget || (e.target as HTMLElement).closest(".intro__stage")) stageSwipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = stageSwipe.current;
        stageSwipe.current = null;
        if (!s || drag.current || (e.target as HTMLElement).closest(".card")) return;
        if (s.y - e.clientY > 50 || e.clientX - s.x > 70) void trigger();
      }}
    >
      <div ref={camera} className="intro__camera">
        <div ref={stage} className="intro__stage">
          <div className="intro__desk" />
          <div className="rig rig--xp">
            <div className="it it--tower">
              <Tower />
            </div>
            <div className="it it--mon mon--crt">
              <CrtBody />
              <Screen kind="crt" name={name} typed={typed} />
              <CrtGlare />
            </div>
            <div className="it it--kb">
              <XpKeyboard />
            </div>
            <div className="it it--mouse">
              <XpMouse />
            </div>
            <div className="it it--reader">
              <ReaderBack t={READER_XP} />
            </div>
          </div>
          <div className="rig rig--mac">
            <div className="it it--mon mon--aio">
              <AioBody />
              <Screen kind="lcd" name={name} typed={typed} />
              <AioGlare />
            </div>
            <div className="it it--kb">
              <MacKeyboard />
            </div>
            <div className="it it--mouse">
              <MacMouse />
            </div>
            <div className="it it--reader">
              <ReaderBack t={READER_MAC} />
            </div>
          </div>
          <div ref={shadow} className="card-shadow" aria-hidden />
          <button
            ref={card}
            type="button"
            className="card"
            aria-label={`Business card of ${name}. Press Enter to pass it through the card reader and start.`}
            onPointerDown={onCardDown}
            onPointerMove={onCardMove}
            onPointerUp={onCardUp}
            onPointerCancel={onCardUp}
            onClick={onCardClick}
          >
            <span className="card__face">
              <span className="card__name">{name}</span>
              {headline && <span className="card__headline">{headline}</span>}
              <span className="card__stripe" />
            </span>
          </button>
          <div className="rig rig--xp rig--front">
            <div className="it it--reader">
              <ReaderFront t={READER_XP} />
            </div>
          </div>
          <div className="rig rig--mac rig--front">
            <div className="it it--reader">
              <ReaderFront t={READER_MAC} />
            </div>
          </div>
          <button ref={hit} type="button" tabIndex={-1} className="it it--reader reader-hit" aria-hidden onClick={() => void trigger()} />
        </div>
      </div>
      <p className="intro__hint" aria-hidden>
        <span className="hint--fine">Drag the card through the reader</span>
        <span className="hint--coarse">Swipe the card through the reader</span>
        <span className="intro__hint-alt">or tap it · scroll · press Enter</span>
      </p>
      <button type="button" className="intro__skip" onClick={skip}>
        Skip intro <kbd>Esc</kbd>
      </button>
      <div className="sr-only-live" aria-live="polite">
        {phase === "booting" ? "Card accepted. Starting up." : liveLines.join(". ")}
      </div>
    </div>
  );
}
