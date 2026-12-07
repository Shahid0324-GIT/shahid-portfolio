"use client";

import { useSyncExternalStore } from "react";

/** What the opening does for this visit. "done" is set once it has ended. */
export type IntroMode = "full" | "quick" | "off" | "done";

export const SESSION_KEY = "shahid-intro-v2";
export const SEEN_KEY = "shahid-intro-seen";
export const MUTE_KEY = "shahid-intro-muted";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** A small script in the page's head picks the mode before the first paint. */
export function readMode(): IntroMode {
  const mode = document.documentElement.dataset.intro;
  return mode === "full" || mode === "quick" || mode === "done" ? mode : "off";
}

/** Called when the opening ends or is skipped. */
export function finishIntro() {
  document.documentElement.dataset.intro = "done";
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch { /* The opening may show again next time. */ }
  listeners.forEach(listener => listener());
}

/** True when nothing is covering the page: no opening this visit, or it has ended. */
export const useIntroDone = () => useSyncExternalStore(subscribe, () => { const mode = readMode(); return mode === "off" || mode === "done"; }, () => false);
export const useIntroMode = () => useSyncExternalStore(subscribe, readMode, () => "full" as IntroMode);
