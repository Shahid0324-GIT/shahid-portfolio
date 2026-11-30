"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Unlock from "@/components/game/Unlock";

type Mood = "calm" | "shock" | "focus" | "joy";

/** An original little hooded dev, drawn with a different face per mood. */
function Hero({ mood }: { mood: Mood }) {
  return <svg viewBox="0 0 120 110" className="manga-hero" aria-hidden="true">
    <g stroke="#15121b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 108 Q24 78 40 68 H80 Q96 78 98 108Z" fill="#d7332a" />
      <path d="M28 46 Q26 8 60 8 Q94 8 92 46 Q92 76 60 78 Q28 76 28 46Z" fill="#d7332a" />
      <path d="M38 46 Q38 24 60 24 Q82 24 82 46 Q82 68 60 68 Q38 68 38 46Z" fill="#ffe2c4" />
      <path d="M38 42 Q46 22 60 24 Q56 34 66 32 Q68 38 82 40 Q80 22 60 22 Q40 22 38 42Z" fill="#15121b" />
      {mood === "calm" && <><path d="M46 47 h8 M66 47 h8" /><path d="M54 58 q6 3 12 0" fill="none" /></>}
      {mood === "shock" && <><circle cx="50" cy="47" r="5" fill="#fff" /><circle cx="70" cy="47" r="5" fill="#fff" /><ellipse cx="60" cy="60" rx="5" ry="6" fill="#15121b" /></>}
      {mood === "focus" && <><path d="M44 41 l12 4 M76 41 l-12 4" /><circle cx="50" cy="50" r="2.5" fill="#15121b" /><circle cx="70" cy="50" r="2.5" fill="#15121b" /><path d="M54 60 h12" /></>}
      {mood === "joy" && <><path d="M45 49 q5 -7 10 0 M65 49 q5 -7 10 0" fill="none" /><path d="M50 55 q10 14 20 0Z" fill="#15121b" /></>}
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
