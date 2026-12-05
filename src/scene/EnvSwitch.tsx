"use client";
/**
 * Persistent top-centre Windows / Mac selector + sound popover (toggle, volume,
 * replay intro). Switching env only flips <html data-env> (via prefs): no URL
 * change, no remount. Before hydration the pressed look comes from [data-env]
 * CSS, so there is no flash for returning visitors.
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrefs, type Env } from "@/lib/prefs";
import { play, unlockAudio } from "@/audio";

const OPTIONS: { env: Env; label: string }[] = [
  { env: "xp", label: "Windows" },
  { env: "mac", label: "Mac" },
];

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden focusable="false">
      <path d="M2.5 6h2.2L8 3.2v9.6L4.7 10H2.5z" fill="currentColor" />
      {on ? (
        <path d="M10.2 5.6a3.3 3.3 0 0 1 0 4.8M12 3.9a5.7 5.7 0 0 1 0 8.2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      ) : (
        <path d="M10.4 6l3.6 4M14 6l-3.6 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function EnvSwitch() {
  const { env, sound, volume, setEnv, setSound, setVolume, replayIntro } = usePrefs();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const pop = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        btn.current?.focus();
      } else if (pop.current?.parentElement?.contains(e.target as Node)) return;
      setOpen(false);
    };
    addEventListener("pointerdown", close);
    addEventListener("keydown", close, true);
    return () => {
      removeEventListener("pointerdown", close);
      removeEventListener("keydown", close, true);
    };
  }, [open]);

  const choose = (next: Env) => {
    unlockAudio();
    if (next === env) return;
    setEnv(next);
    play("env-switch");
  };

  return (
    <div className="envswitch">
      <div className="envswitch__seg" role="group" aria-label="Interface style">
        {OPTIONS.map((o) => (
          <button
            key={o.env}
            type="button"
            className={`envswitch__opt envswitch__opt--${o.env}`}
            aria-pressed={mounted ? env === o.env : undefined}
            onClick={() => choose(o.env)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="envswitch__sound">
        <button
          ref={btn}
          type="button"
          className="envswitch__icon"
          aria-expanded={open}
          aria-controls="envswitch-pop"
          aria-label={mounted ? `Sound settings (sound ${sound ? "on" : "off"})` : "Sound settings"}
          onClick={() => (unlockAudio(), setOpen((o) => !o))}
        >
          <SpeakerIcon on={!mounted || sound} />
        </button>
        {open && (
        <div ref={pop} id="envswitch-pop" className="envswitch__pop">
          <label className="envswitch__row">
            <input
              type="checkbox"
              role="switch"
              checked={sound}
              onChange={(e) => {
                setSound(e.target.checked);
                if (e.target.checked) unlockAudio(), play("click");
              }}
            />
            <span>Sound</span>
          </label>
          <label className="envswitch__row">
            <span>Volume</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(volume * 100)}
              disabled={!sound}
              aria-valuetext={`${Math.round(volume * 100)}%`}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              onPointerUp={() => play("click")}
            />
          </label>
          <a
            href="/"
            className="envswitch__replay"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              replayIntro();
              router.push("/");
            }}
          >
            Replay intro
          </a>
        </div>
        )}
      </div>
    </div>
  );
}
