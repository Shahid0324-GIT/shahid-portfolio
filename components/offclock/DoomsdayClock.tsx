"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Square, Volume2 } from "lucide-react";
import { DOOMSDAY_KEY } from "@/utils/doomsday";
import { correctClock, secondsLeft } from "@/utils/doomsday-time";
import { toggleTrack, useTrack } from "@/utils/music";

// Checked several times a second, so each digit changes when the video's does.
const often = (tick: () => void) => {
  const timer = setInterval(tick, 200);
  return () => clearInterval(timer);
};

/** Counts down to the film, and offers the sound of Marvel's live clock. */
export default function DoomsdayClock() {
  // Nothing is drawn on the server, where the time would already be out of date.
  const left = useSyncExternalStore(often, secondsLeft, () => null);
  const playing = useTrack() === DOOMSDAY_KEY;
  useEffect(() => { correctClock(); }, []);
  if (left === null || left <= 0) return null;

  const parts = [
    ["days", Math.floor(left / 86400)],
    ["hours", Math.floor(left / 3600) % 24],
    ["minutes", Math.floor(left / 60) % 60],
    ["seconds", left % 60],
  ] as const;

  return <aside className="doomsday" aria-label="Countdown to Avengers: Doomsday">
    <div>
      <h3>Avengers: Doomsday</h3>
      <p className="doomsday-date">In cinemas 18 December, 17 in India</p>
    </div>
    <ul className="doomsday-digits">{parts.map(([name, value]) => <li key={name}><strong>{String(value).padStart(2, "0")}</strong><span>{name}</span></li>)}</ul>
    <button type="button" aria-pressed={playing} onClick={() => toggleTrack(DOOMSDAY_KEY)} data-sfx data-cursor={playing ? "STOP" : "PLAY"}>
      {playing ? <><Square size={15} aria-hidden="true" />Stop the clock</> : <><Volume2 size={17} aria-hidden="true" />Hear the live clock</>}
    </button>
  </aside>;
}
