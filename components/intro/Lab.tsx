"use client";

import Link from "next/link";
import { useState } from "react";
import { PEN_SLICES } from "@/utils/intro-config";
import { sound, unlockSound } from "@/utils/intro-sound";

type Cue = { label: string; note: string; play: () => void };

/** Plays each of the opening's sounds on its own, so that they can be judged one by one. */
export default function Lab() {
  const [ready, setReady] = useState(false);
  const cues: Cue[] = [
    { label: "Boot music", note: "8-bit loop, by fluffrabbit", play: () => sound.boot() },
    { label: "Campfire", note: "Harp theme with a crackling fire", play: () => sound.camp() },
    { label: "G-pen stroke", note: "Quill on paper, one slice", play: () => sound.pen(0, 1, "g") },
    { label: "Maru pen stroke", note: "The same recording, higher and lighter", play: () => sound.pen(1, 1, "maru") },
    ...PEN_SLICES.map((slice, index) => ({ label: `Pen slice ${index + 1}`, note: `${slice.len}s from ${slice.at}s`, play: () => sound.pen(index, slice.len, "g") })),
    { label: "Page flip", note: "Three different flips in turn", play: () => sound.flip(Math.floor(Math.random() * 3)) },
    { label: "Reactor power-up", note: "Hum climbing for 2 seconds, then the burst", play: () => { sound.reactor(2); setTimeout(() => sound.bloom(), 1900); } },
    { label: "Start blip", note: "The tone when Press Start is pressed", play: () => sound.blip() },
  ];

  return <main className="lab">
    <h1>Intro sounds</h1>
    <p>Each button plays one sound from the opening. Press Stop to silence everything.</p>
    {!ready
      ? <button type="button" className="button button-hot" onClick={async () => { await unlockSound(); setReady(true); }}>Turn on sound</button>
      : <>
          <ul>{cues.map(cue => <li key={cue.label}><button type="button" className="button" onClick={cue.play}>{cue.label}</button><span>{cue.note}</span></li>)}</ul>
          <button type="button" className="button button-hot" onClick={() => sound.stopAll(.3)}>Stop</button>
        </>}
    <p><Link className="text-link" href="/?intro=replay">Watch the whole opening</Link></p>
  </main>;
}
