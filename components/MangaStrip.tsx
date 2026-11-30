"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Unlock from "@/components/game/Unlock";

type Mood = "calm" | "shock" | "focus" | "joy";

/** An arm reaching from the shoulder to a hand. */
function Arm({ from, to }: { from: [number, number]; to: [number, number] }) {
  const line = `M${from} Q${(from[0] + to[0]) / 2 + (to[0] < 60 ? -8 : 8)} ${(from[1] + to[1]) / 2 + 8} ${to}`;
  return <>
    <path d={line} fill="none" stroke="#15121b" strokeWidth="15" />
    <path d={line} fill="none" stroke="#d7332a" strokeWidth="8" />
    <circle cx={to[0]} cy={to[1]} r="6.5" fill="#ffe2c4" />
  </>;
}

/**
 * An original little hooded dev. The head is deliberately blank, so each mood is told
 * with the hands and the things around them.
 */
function Hero({ mood }: { mood: Mood }) {
  return <svg viewBox="0 0 120 110" className="manga-hero" aria-hidden="true">
    <g stroke="#15121b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 108 Q24 78 40 68 H80 Q96 78 98 108Z" fill="#d7332a" />
      <path d="M28 46 Q26 8 60 8 Q94 8 92 46 Q92 76 60 78 Q28 76 28 46Z" fill="#d7332a" />
      <path d="M38 46 Q38 24 60 24 Q82 24 82 46 Q82 68 60 68 Q38 68 38 46Z" fill="#ffe2c4" />
      {/* Calm: a warm mug. */}
      {mood === "calm" && <>
        <path d="M100 82 h3 a7 7 0 0 1 0 14 h-3" fill="none" />
        <path d="M82 78 h20 v22 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4Z" fill="#fff" />
        <path d="M88 70 q-5 -6 0 -12 M97 70 q-5 -6 0 -12" fill="none" />
        <Arm from={[40, 80]} to={[82, 94]} />
      </>}
      {/* Shock: both hands up and a start. */}
      {mood === "shock" && <>
        <Arm from={[34, 86]} to={[16, 58]} />
        <Arm from={[86, 86]} to={[104, 58]} />
        <path d="M24 22 l-11 -7 M22 36 l-13 -1 M34 11 l-5 -9 M98 36 l13 -1 M86 11 l5 -9" fill="none" />
      </>}
      {/* Focus: typing hard. */}
      {mood === "focus" && <>
        <path d="M38 78 h44 l3 24 h-50Z" fill="#c9c4d6" />
        <path d="M55 86 l-5 4 5 4 M65 86 l5 4 -5 4" fill="none" strokeWidth="3" />
        <path d="M26 102 h68 v6 h-68Z" fill="#fff" />
        <Arm from={[32, 86]} to={[31, 100]} />
        <Arm from={[88, 86]} to={[89, 100]} />
        <path d="M100 22 q9 12 0 16 q-9 -4 0 -16Z" fill="#9fd8ff" />
        <path d="M6 50 h14 M3 62 h19 M8 74 h11" fill="none" />
      </>}
      {/* Joy: arms in the air. */}
      {mood === "joy" && <>
        <Arm from={[34, 84]} to={[13, 34]} />
        <Arm from={[86, 84]} to={[107, 34]} />
        <path d="M22 4 q1 8 9 9 q-8 1 -9 9 q-1 -8 -9 -9 q8 -1 9 -9Z M9 72 q1 6 7 7 q-6 1 -7 7 q-1 -6 -7 -7 q6 -1 7 -7Z" fill="#ffd36b" />
      </>}
    </g>
  </svg>;
}

const panels: { mood: Mood; narration: string; speech: string; sfx: string; tone: string }[] = [
  { mood: "calm", narration: "Late evening. The logs are quiet.", speech: "One last deploy, then dinner.", sfx: "シーン…", tone: "tone-dots" },
  { mood: "shock", narration: "A boss appears: the 500 error.", speech: "In production?!", sfx: "ドン!!", tone: "tone-burst" },
  { mood: "focus", narration: "Read the trace. Dodge. Retry.", speech: "I've seen your attack pattern.", sfx: "シュッ", tone: "tone-speed" },
  { mood: "joy", narration: "BUG FELLED.", speech: "NOW we cook.", sfx: "やった!", tone: "tone-shine" },
];

export default function MangaStrip() {
  const reduced = useReducedMotion();
  const [rightToLeft, setRightToLeft] = useState(false);

  return <div className="manga">
    <div className="manga-head">
      <h3>Boss fight: a four panel story</h3>
      <button type="button" className="chip" aria-pressed={rightToLeft} onClick={() => setRightToLeft(value => !value)} data-sfx>
        {rightToLeft ? "Reading right → left" : "Read it manga style"}
      </button>
    </div>
    <ol className="manga-grid" dir={rightToLeft ? "rtl" : "ltr"}>
      {panels.map((panel, index) => <motion.li key={panel.sfx} layout={!reduced} className={"manga-panel " + panel.tone}
        initial={reduced ? false : { opacity: 0, scale: .7, rotate: index % 2 ? 5 : -5 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true, amount: .5 }}
        transition={{ type: "spring", stiffness: 240, damping: 18, delay: reduced ? 0 : index * .14 }}>
        <div dir="ltr" className="manga-inner">
          <p className="manga-narration">{panel.narration}</p>
          <p className="manga-speech">{panel.speech}</p>
          <span className="manga-sfx" lang="ja" aria-hidden="true">{panel.sfx}</span>
          <Hero mood={panel.mood} />
          <span className="manga-number" aria-hidden="true">{index + 1}</span>
        </div>
      </motion.li>)}
    </ol>
    <Unlock id="comic" />
  </div>;
}
