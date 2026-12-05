/** Pure timing / geometry helpers for the intro (unit-tested in tests/scene). */
import type { Durations } from "./machine";

/** Reader geometry in its 300×160 viewBox: channel ends, front-lip top, channel floor. */
export const READER = { vbW: 300, vbH: 160, chL: 14, chR: 286, lip: 64, floor: 112 };

export const SPEC_WELCOME = ["Card detected.", "Initializing personal archive...", "Loading projects...", "Loading memories...", "", "Welcome to my world."];

/** Typing cadence: each char waits CHAR_MIN..CHAR_MAX ms, a line break waits LINE_PAUSE. */
export const TYPE = { CHAR_MIN: 16, CHAR_MAX: 26, LINE_PAUSE: 140, HOLD: 650 };

export function welcomeLines(configured: unknown): string[] {
  const lines = Array.isArray(configured) ? configured.map(String).map((s) => s.slice(0, 80)) : [];
  return lines.some((l) => l.trim()) ? lines.slice(0, 8) : SPEC_WELCOME;
}

/** Worst-case typing time + hold, so the machine never cuts a line short. */
export function welcomeMs(lines: string[]): number {
  const chars = lines.reduce((n, l) => n + l.length, 0);
  return chars * TYPE.CHAR_MAX + (lines.length - 1) * TYPE.LINE_PAUSE + TYPE.HOLD;
}

export function durations(lines: string[], reduced: boolean): Durations {
  return reduced
    ? { accepted: 350, booting: 900, welcome: 1600, transition: 450 }
    : { accepted: 650, booting: 2100, welcome: welcomeMs(lines), transition: 1100 };
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Card poses relative to the reader, in stage pixels (x = card left, b = card bottom). */
export function slotGeometry(reader: Box, card: { w: number; h: number }) {
  const k = reader.w / READER.vbW;
  const chL = reader.x + READER.chL * k;
  const chR = reader.x + READER.chR * k;
  const floor = reader.y + READER.floor * k;
  const lip = reader.y + READER.lip * k;
  return {
    chL,
    chR,
    floor,
    lip,
    /** card's leading edge just inside the channel */
    entryLeft: chL - card.w * 0.96,
    /** past the read head: swipe counts */
    acceptLeft: chR - card.w * 0.3,
    /** card bottom must be above this to be lifted clear of the channel */
    clear: lip - card.h * 0.08,
  };
}

/**
 * Releasing the card while it sits in the reader channel with its centre between the
 * channel ends counts as a swipe (the read head is passed on the way out).
 * Previously only a full drag past `acceptLeft` was accepted, so a plain drop sprang back.
 */
export function dropAccepted(g: { chL: number; chR: number }, card: { x: number; w: number }, inSlot: boolean) {
  const centre = card.x + card.w / 2;
  return inSlot && centre >= g.chL && centre <= g.chR;
}

/** Camera push: transform (origin 0 0) that maps `screen` to cover the viewport. */
export function pushTransform(screen: Box, vw: number, vh: number, overscan = 1.04) {
  const s = Math.max(vw / screen.w, vh / screen.h) * overscan;
  const cx = screen.x + screen.w / 2;
  const cy = screen.y + screen.h / 2;
  return { s, tx: vw / 2 - s * cx, ty: vh / 2 - s * cy };
}

export const ease = {
  outCubic: (t: number) => 1 - (1 - t) ** 3,
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  inQuad: (t: number) => t * t,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};
