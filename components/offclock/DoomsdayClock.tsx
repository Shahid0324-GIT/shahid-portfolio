"use client";

import { useSyncExternalStore } from "react";
import { Square, Volume2 } from "lucide-react";
import { beforeDoomsday, DOOMSDAY, DOOMSDAY_KEY } from "@/utils/doomsday";
import { toggleTrack, useTrack } from "@/utils/music";

const everySecond = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
};
const second = () => Math.floor(Date.now() / 1000);

/** Counts down to the film, and offers the sound of Marvel's live clock. */
export default function DoomsdayClock() {
  // Nothing is drawn on the server, where the time would already be out of date.
  const now = useSyncExternalStore(everySecond, second, () => null);
  const playing = useTrack() === DOOMSDAY_KEY;
  if (now === null || !beforeDoomsday(now * 1000)) return null;

  const left = Math.ceil(DOOMSDAY / 1000) - now;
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
