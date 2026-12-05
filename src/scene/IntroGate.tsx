"use client";
import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/prefs";
import { IntroScene, type IntroProps } from "./IntroScene";

/**
 * Server markup always contains the scene; CSS shows it only while
 * <html data-intro="pending"> (set pre-paint), so returning visitors never see
 * a flash. After mount it unmounts once the intro is done and mounts a fresh
 * scene again on "Replay intro".
 */
export function IntroGate(props: IntroProps) {
  const done = usePrefs((s) => s.introDone);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (mounted && done) return null;
  return <IntroScene {...props} active={mounted && !done} />;
}
