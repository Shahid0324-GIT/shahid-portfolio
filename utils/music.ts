"use client";

import { useSyncExternalStore } from "react";

// The one track that is playing, shared by every shelf and the player.
let current: string | null = null;
// The last track chosen on each shelf, by the first part of its key ("game", "manga").
const chosen: Record<string, string> = {};
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());
const shelfOf = (key: string) => key.split(":")[0];

export function setTrack(key: string | null) {
  if (key === current) return;
  current = key;
  if (key) chosen[shelfOf(key)] = key;
  notify();
}

/** Plays a track, or stops it if it is already playing. */
export const toggleTrack = (key: string) => setTrack(current === key ? null : key);

/** Used when something without a song is picked: stop, and drop the shelf's choice. */
export function clearChoice(shelf: string) {
  current = null;
  delete chosen[shelf];
  notify();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const useTrack = () => useSyncExternalStore(subscribe, () => current, () => null);
export const useChoice = (shelf: string) => useSyncExternalStore(subscribe, () => chosen[shelf] ?? null, () => null);

// The track list: null while closed, otherwise the shelf it was opened from ("" for all).
let library: string | null = null;

export function openLibrary(shelf = "") { library = shelf; notify(); }
export function closeLibrary() { library = null; notify(); }
export const useLibrary = () => useSyncExternalStore(subscribe, () => library, () => null);
