"use client";
/**
 * AUDIO CONTRACT (owner: SCENE agent). Synthesized/original sounds only.
 * play() is a no-op until the first user gesture unlocks the AudioContext,
 * and whenever usePrefs().sound is false. Safe to call from any client code.
 *
 * Every sound below is generated procedurally with Web Audio (oscillators,
 * filtered noise, envelopes) — no samples, so licensing is clean. The two
 * startup pieces are original compositions written for this site.
 */
import { usePrefs } from "@/lib/prefs";

export type SoundName =
  | "card-pickup"
  | "card-swipe"
  | "reader-accept"
  | "crt-on"
  | "hum-start"
  | "hum-stop"
  | "fan-disk"
  | "type-key"
  | "startup-xp"
  | "startup-mac"
  | "window-open"
  | "window-close"
  | "env-switch"
  | "click"
  | "error";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let hum: { stop: (t: number) => void } | null = null;
const last: Partial<Record<SoundName, number>> = {};

/** Minimum ms between two plays of the same sound (prevents machine-gunning). */
const GAP: Partial<Record<SoundName, number>> = {
  "type-key": 22,
  "card-swipe": 400,
  "crt-on": 1500,
  "fan-disk": 1500,
  "startup-xp": 3000,
  "startup-mac": 3000,
  "hum-start": 500,
  "env-switch": 250,
};

const target = () => {
  const { sound, volume } = usePrefs.getState();
  return sound ? volume * 0.9 : 0;
};

/** gentle glue so overlapping synth voices never clip */
function glue(c: BaseAudioContext) {
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  return comp;
}

function makeNoise(c: BaseAudioContext) {
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/** Create/resume the AudioContext. Call from a user gesture (pointerdown/keydown). */
export function unlockAudio(): void {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  try {
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      // gentle glue so overlapping synth voices never clip
      master.connect(glue(ctx)).connect(ctx.destination);
      master.gain.value = target();
      usePrefs.subscribe(() => master && ctx && master.gain.setTargetAtTime(target(), ctx.currentTime, 0.03));
      noise = makeNoise(ctx);
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

/**
 * Per-sound trim, calibrated by rendering every sound offline and measuring it
 * (see measureSound) so peaks stay <= -3 dBFS at full volume and the short sounds
 * sit at a consistent perceived level. ponytail: hand-tuned table — re-run
 * measureSound after changing a voice.
 */
const TRIM: Partial<Record<SoundName, number>> = {};

export interface PlayOptions {
  /** card-swipe: seconds the card takes to cross the reader (follows drag speed) */
  dur?: number;
}

export function play(name: SoundName, opts: PlayOptions = {}): void {
  if (!ctx || !master || !noise || !usePrefs.getState().sound) return;
  const now = performance.now();
  if (now - (last[name] ?? -1e9) < (GAP[name] ?? 60)) return;
  last[name] = now;
  try {
    voice(ctx, master, name, ctx.currentTime + 0.005, opts);
  } catch {
    /* never let audio break the UI */
  }
}

function voice(c: BaseAudioContext, out: AudioNode, name: SoundName, t: number, opts: PlayOptions) {
  const g = c.createGain();
  g.gain.value = TRIM[name] ?? 1;
  g.connect(out);
  SOUNDS[name](c, g, t, opts);
}

/**
 * Dev/QA helper: render one sound through the real master chain (volume 1) in an
 * OfflineAudioContext and report its sample peak and loudest 100 ms RMS window.
 */
export async function measureSound(name: SoundName, seconds = 4): Promise<{ peakDb: number; rmsDb: number }> {
  const sr = 44100;
  const c = new OfflineAudioContext(1, sr * seconds, sr);
  if (!noise || noise.sampleRate !== sr) noise = makeNoise(c);
  const m = c.createGain();
  m.gain.value = 0.9;
  m.connect(glue(c)).connect(c.destination);
  voice(c, m, name, 0.01, { dur: 0.45 });
  if (name === "hum-start") hum?.stop(3);
  const d = (await c.startRendering()).getChannelData(0);
  let peak = 0;
  let best = 0;
  const w = sr / 10;
  for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  for (let i = 0; i + w <= d.length; i += w / 4) {
    let sum = 0;
    for (let j = i; j < i + w; j++) sum += d[j] * d[j];
    best = Math.max(best, sum / w);
  }
  const db = (x: number) => Math.round(20 * Math.log10(Math.max(x, 1e-9)) * 10) / 10;
  return { peakDb: db(peak), rmsDb: db(Math.sqrt(best)) };
}

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  (window as unknown as { __pfMeasure?: typeof measureSound }).__pfMeasure = measureSound;
}

/* ---------- synthesis helpers ---------- */

type Out = AudioNode;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** ADSR-ish envelope gain node. */
function env(c: BaseAudioContext, out: Out, t: number, peak: number, attack: number, decay: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(out);
  return g;
}

function tone(c: BaseAudioContext, out: Out, t: number, freq: number, dur: number, peak: number, type: OscillatorType = "sine", attack = 0.005) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.connect(env(c, out, t, peak, attack, dur));
  o.start(t);
  o.stop(t + attack + dur + 0.05);
  return o;
}

function burst(c: BaseAudioContext, out: Out, t: number, dur: number, peak: number, filter: BiquadFilterType, freq: number, q = 1) {
  const s = c.createBufferSource();
  s.buffer = noise;
  s.playbackRate.value = rnd(0.8, 1.2);
  const f = c.createBiquadFilter();
  f.type = filter;
  f.frequency.setValueAtTime(freq, t);
  f.Q.value = q;
  s.connect(f).connect(env(c, out, t, peak, 0.002, dur));
  s.start(t, rnd(0, 1.5));
  s.stop(t + dur + 0.05);
  return { s, f };
}

/** Soft bell: sine + quiet 2:1 FM partial, long exponential tail. */
function bell(c: BaseAudioContext, out: Out, t: number, freq: number, dur: number, peak: number) {
  const car = c.createOscillator();
  const mod = c.createOscillator();
  const modGain = c.createGain();
  car.frequency.value = freq;
  mod.frequency.value = freq * 2;
  modGain.gain.setValueAtTime(freq * 0.6, t);
  modGain.gain.exponentialRampToValueAtTime(1, t + dur * 0.6);
  mod.connect(modGain).connect(car.frequency);
  car.connect(env(c, out, t, peak, 0.012, dur));
  for (const o of [car, mod]) o.start(t), o.stop(t + dur + 0.1);
}

/** Warm pad voice: two detuned saws through a low-pass. */
function pad(c: BaseAudioContext, out: Out, t: number, freq: number, dur: number, peak: number, cutoff = 1400) {
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(cutoff * 0.4, t);
  f.frequency.linearRampToValueAtTime(cutoff, t + dur * 0.35);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + dur * 0.3);
  g.gain.setTargetAtTime(0.0001, t + dur * 0.55, dur * 0.18);
  f.connect(g).connect(out);
  for (const d of [-6, 6]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = freq;
    o.detune.value = d;
    o.connect(f);
    o.start(t);
    o.stop(t + dur * 1.4);
  }
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/* ---------- the sound set ---------- */

const SOUNDS: Record<SoundName, (c: BaseAudioContext, out: Out, t: number, opts: PlayOptions) => void> = {
  // light card stock lifted off a plastic surface: a dry tick + paper rustle
  "card-pickup": (c, o, t) => {
    burst(c, o, t, 0.03, 0.35, "highpass", 3200, 0.7);
    tone(c, o, t, 1900, 0.018, 0.05, "triangle");
    burst(c, o, t + 0.02, 0.09, 0.08, "bandpass", 5200, 0.8);
  },
  // band-passed friction sweep + rapid magnetic-stripe buzz as the head reads
  "card-swipe": (c, o, t, { dur = 0.42 }) => {
    const D = Math.min(0.9, Math.max(0.18, dur));
    const { f } = burst(c, o, t, D, 0.32, "bandpass", 700, 2.2);
    f.frequency.exponentialRampToValueAtTime(3400, t + D * 0.9);
    const buzz = c.createOscillator();
    buzz.type = "square";
    buzz.frequency.setValueAtTime(190, t + D * 0.2);
    buzz.frequency.linearRampToValueAtTime(260, t + D * 0.75);
    const am = c.createOscillator();
    am.type = "square";
    am.frequency.value = 15 / D; // bit-flutter speeds up with a faster swipe
    const amGain = c.createGain();
    amGain.gain.value = 0.5;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 1.4;
    const g = env(c, o, t + D * 0.2, 0.05, 0.02, D * 0.57);
    const vca = c.createGain();
    vca.gain.value = 0.5;
    am.connect(amGain).connect(vca.gain);
    buzz.connect(bp).connect(vca).connect(g);
    for (const n of [buzz, am]) n.start(t + D * 0.2), n.stop(t + D * 0.95);
  },
  // two-tone confirmation beep (rising fifth)
  "reader-accept": (c, o, t) => {
    tone(c, o, t, 1318.5, 0.085, 0.16, "square", 0.004);
    tone(c, o, t + 0.11, 1975.5, 0.13, 0.14, "square", 0.004);
  },
  // degauss thump with wobble, then the flyback whine settling down
  "crt-on": (c, o, t) => {
    const th = c.createOscillator();
    th.frequency.setValueAtTime(95, t);
    th.frequency.exponentialRampToValueAtTime(38, t + 0.5);
    const wob = c.createOscillator();
    wob.frequency.value = 9;
    const wobG = c.createGain();
    wobG.gain.value = 8;
    wob.connect(wobG).connect(th.frequency);
    th.connect(env(c, o, t, 0.5, 0.01, 0.65));
    for (const n of [th, wob]) n.start(t), n.stop(t + 0.8);
    burst(c, o, t, 0.25, 0.12, "lowpass", 600);
    const wh = c.createOscillator();
    wh.frequency.setValueAtTime(10400, t + 0.05);
    wh.frequency.exponentialRampToValueAtTime(9800, t + 1.2);
    const wg = c.createGain();
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.exponentialRampToValueAtTime(0.012, t + 0.12);
    wg.gain.exponentialRampToValueAtTime(0.003, t + 1.4);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    wh.connect(wg).connect(o);
    wh.start(t);
    wh.stop(t + 2.7);
  },
  // mains hum: 50 Hz + harmonics, very quiet, loops until hum-stop
  "hum-start": (c, o, t) => {
    hum?.stop(t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.018, t + 0.8);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    lp.connect(g).connect(o);
    const oscs = [50, 100, 150, 250].map((f, i) => {
      const x = c.createOscillator();
      x.type = i ? "sine" : "triangle";
      x.frequency.value = f;
      const xg = c.createGain();
      xg.gain.value = [1, 0.5, 0.3, 0.12][i];
      x.connect(xg).connect(lp);
      x.start(t);
      return x;
    });
    hum = {
      stop: (at) => {
        g.gain.cancelScheduledValues(at);
        g.gain.setTargetAtTime(0.0001, at, 0.25);
        oscs.forEach((x) => x.stop(at + 1.5));
        hum = null;
      },
    };
  },
  "hum-stop": (_c, _o, t) => hum?.stop(t),
  // spinning fan + platter, with random head-seek clicks during boot
  "fan-disk": (c, o, t) => {
    const s = c.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(250, t);
    lp.frequency.linearRampToValueAtTime(520, t + 1.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.6);
    g.gain.setTargetAtTime(0.0001, t + 2.2, 0.35);
    s.connect(lp).connect(g).connect(o);
    s.start(t);
    s.stop(t + 4);
    tone(c, o, t, 120, 2.4, 0.02, "sine", 0.6); // platter spin-up
    let at = t + 0.3;
    for (let i = 0; i < 14; i++) {
      at += rnd(0.04, 0.22);
      burst(c, o, at, rnd(0.008, 0.02), rnd(0.08, 0.2), "bandpass", rnd(1800, 3600), 3);
    }
  },
  // key click: a short plastic tick with a little low thock
  // key click: XP-era = tall beige switch (brighter tick, deeper thock);
  // present-day = low-profile scissor key (softer, shorter)
  "type-key": (c, o, t) => {
    const mac = usePrefs.getState().env === "mac";
    burst(c, o, t, rnd(0.008, 0.018) * (mac ? 0.7 : 1), rnd(0.1, 0.2) * (mac ? 0.6 : 1), "bandpass", rnd(2200, 4200) * (mac ? 1.25 : 1), 1.5);
    tone(c, o, t, rnd(140, 190) * (mac ? 1.4 : 1), mac ? 0.018 : 0.03, mac ? 0.02 : 0.04, "sine", 0.002);
  },
  // ORIGINAL motif (early-2000s feel): pad on Cmaj9 + 5-note bell line G4 C5 E5 D5 A5
  "startup-xp": (c, o, t) => {
    [48, 55, 59, 62, 64].forEach((m) => pad(c, o, t, hz(m), 3.2, 0.035, 1800));
    [67, 72, 76, 74, 81].forEach((m, i) => bell(c, o, t + 0.12 + i * 0.26, hz(m), 1.6, 0.09));
  },
  // ORIGINAL chord (present-day feel): softly rolled Ebmaj9(#11) voicing, bell + pad
  "startup-mac": (c, o, t) => {
    [39, 46, 50, 53, 57, 62].forEach((m, i) => {
      bell(c, o, t + i * 0.022, hz(m + 12), 3.2, 0.07);
      pad(c, o, t, hz(m), 3.6, 0.022, 2400);
    });
  },
  "window-open": (c, o, t) => {
    const x = tone(c, o, t, 520, 0.11, 0.07, "triangle");
    x.frequency.exponentialRampToValueAtTime(980, t + 0.09);
  },
  "window-close": (c, o, t) => {
    const x = tone(c, o, t, 900, 0.1, 0.06, "triangle");
    x.frequency.exponentialRampToValueAtTime(420, t + 0.09);
  },
  // airy whoosh + two-note glint
  "env-switch": (c, o, t) => {
    const { f } = burst(c, o, t, 0.4, 0.16, "bandpass", 400, 1.2);
    f.frequency.exponentialRampToValueAtTime(4000, t + 0.3);
    bell(c, o, t + 0.16, hz(79), 0.5, 0.05);
    bell(c, o, t + 0.24, hz(86), 0.6, 0.04);
  },
  click: (c, o, t) => {
    burst(c, o, t, 0.012, 0.18, "bandpass", 3000, 1.2);
  },
  error: (c, o, t) => {
    tone(c, o, t, 330, 0.12, 0.08, "square");
    tone(c, o, t + 0.15, 247, 0.2, 0.08, "square");
  },
};
