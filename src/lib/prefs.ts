"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

/** PREFERENCES CONTRACT — persisted to localStorage key "pf-prefs". */
export type Env = "xp" | "mac";

interface Prefs {
  env: Env;
  sound: boolean;
  volume: number; // 0..1
  introDone: boolean;
  setEnv: (env: Env) => void;
  setSound: (on: boolean) => void;
  setVolume: (v: number) => void;
  completeIntro: () => void;
  replayIntro: () => void;
}

export const usePrefs = create<Prefs>()(
  persist(
    (set) => ({
      env: "xp",
      sound: true,
      volume: 0.5,
      introDone: false,
      setEnv: (env) => {
        document.documentElement.dataset.env = env;
        set({ env });
      },
      setSound: (sound) => set({ sound }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      completeIntro: () => {
        document.documentElement.dataset.intro = "done";
        set({ introDone: true });
      },
      replayIntro: () => {
        document.documentElement.dataset.intro = "pending";
        set({ introDone: false });
      },
    }),
    { name: "pf-prefs", partialize: ({ env, sound, volume, introDone }) => ({ env, sound, volume, introDone }) },
  ),
);

/**
 * Inline, pre-paint script (no flash): sets data-env / data-intro on <html>.
 * data-intro is "pending" or "done"; the intro is only shown when "pending", so
 * no-JS visitors and returning visitors never see it. A Skip click that lands before
 * React hydrates (window.__introLive unset) is handled here and persisted.
 */
export const PREFS_BOOTSTRAP = `try{var p=JSON.parse(localStorage.getItem('pf-prefs')||'{}').state||{};var d=document.documentElement;d.dataset.env=p.env==='mac'?'mac':'xp';d.dataset.intro=p.introDone?'done':'pending';if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.motion='reduce';document.addEventListener('click',function(e){var t=e.target;if(window.__introLive||!(t&&t.closest&&t.closest('.intro__skip')))return;d.dataset.intro='done';p.introDone=true;localStorage.setItem('pf-prefs',JSON.stringify({state:p,version:0}))},true)}catch(e){}`;
