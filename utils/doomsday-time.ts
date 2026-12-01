"use client";

import { DOOMSDAY } from "@/utils/doomsday";

// Marvel's clock counts to the same moment as ours, but two things can pull a copy of it
// out of step: a visitor's device clock may be wrong, and YouTube shows live video some
// seconds late.

/** How far behind real time the live video usually is, in seconds. */
const STREAM_DELAY = 20;

/** Seconds to add to this device's clock to get the real time. */
let correction = 0;
/** The real time at which the video frame on screen was made, while the stream plays. */
let frame: { time: number; at: number } | null = null;

/** Called by the player with the stream's own timestamp for the frame being shown. */
export function reportFrame(time: number) {
  // Anything far from now is not a timestamp we understand.
  if (Math.abs(time - Date.now() / 1000) < 3600) frame = { time, at: Date.now() };
}
export const clearFrame = () => { frame = null; };

/** Asks the site's server for the time. If that fails, the device clock is used as it is. */
export async function correctClock() {
  try {
    const asked = Date.now();
    const response = await fetch("/api/time", { cache: "no-store" });
    const { now } = await response.json() as { now: number };
    if (response.ok && Number.isFinite(now)) correction = (now - (asked + Date.now()) / 2) / 1000;
  } catch { /* Offline: keep the device clock. */ }
}

/** Whole seconds left, as Marvel's live video shows them. */
export function secondsLeft() {
  const device = Date.now();
  // While the stream plays here, follow the picture exactly. Otherwise estimate it.
  const shown = frame && device - frame.at < 2000
    ? frame.time + (device - frame.at) / 1000
    : device / 1000 + correction - STREAM_DELAY;
  return Math.ceil(DOOMSDAY / 1000 - shown);
}
