"use client";

import { useEffect, useState } from "react";
import { INK, TIPS } from "@/utils/intro-config";

// None of the scenes has a face in it: just objects, light and ink.

const BLOCKS = 20;

const GREETINGS = [
  { lang: "en", label: "HELLO / WELCOME" },
  { lang: "ar", label: "مرحباً / أهلاً بك" },
  { lang: "ja", label: "こんにちは / ようこそ" },
];

/** Scene one: the game boots, and a pixel bar fills as the page really loads. */
export function BootScene({ progress, state }: { progress: number; state: "loading" | "ready" | "playing" }) {
  const [tip, setTip] = useState(0);
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setInterval(() => setTip(value => (value + 1) % TIPS.length), 1500);
    return () => clearInterval(timer);
  }, [state]);

  const lit = Math.round(progress / 100 * BLOCKS);
  return <div className="intro-layer intro-boot" data-state={state}>
    <div className="intro-top"><span className="wordmark"><span>shahid<b>.</b></span></span><span className="eyebrow">{state === "loading" ? "NOW LOADING" : "SAVE FILE 01"}</span></div>
    <div className="intro-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="intro-logo" src="/logo.svg" alt="" width={92} height={92} />
      <div className="intro-bar" role="progressbar" aria-label="Loading the portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        {Array.from({ length: BLOCKS }, (_, i) => <i key={i} data-lit={i < lit || undefined} />)}
      </div>
      <p className="intro-status">{state === "loading" ? `LOADING SAVE FILE… ${Math.round(progress)}%` : "SAVE FILE LOADED"}</p>
      <p className="intro-tip" aria-hidden="true" key={tip}>{state === "loading" ? TIPS[tip] : ""}</p>
    </div>
    <div className="intro-bottom"><span className="eyebrow">PLAYER ONE</span><span className="eyebrow">TELANGANA, INDIA</span></div>
  </div>;
}

/** Scene two: a fire catches while the name is said in three languages. */
export function CampScene() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timers = [setTimeout(() => setIndex(1), 700), setTimeout(() => setIndex(2), 1400)];
    return () => timers.forEach(clearTimeout);
  }, []);
  const name = GREETINGS[index];
  return <div className="intro-layer intro-camp">
    <div className="intro-stars" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 23 + 5) % 62}%`, animationDelay: `${(i % 7) * .35}s` }} />)}</div>
    <div className="intro-center">
      <svg className="intro-fire" viewBox="0 0 120 130" aria-hidden="true">
        <ellipse className="intro-glow" cx="60" cy="112" rx="52" ry="12" />
        <g stroke="#17141f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 116 L98 124 M24 126 L96 112" stroke="#7a4a26" strokeWidth="9" />
          <g className="intro-flame">
            <path d="M60 14 Q96 62 86 94 Q80 118 60 118 Q36 118 32 92 Q28 66 48 50 Q48 68 58 72 Q50 48 60 14Z" fill="#ff6a2b" />
            <path d="M60 64 Q78 84 74 100 Q70 114 60 114 Q48 112 47 98 Q46 82 60 64Z" fill="#ffd36b" stroke="none" />
          </g>
        </g>
        <g className="intro-sparks" fill="#ffd36b">{Array.from({ length: 9 }, (_, i) => <rect key={i} x={44 + (i * 11) % 34} y="60" width="3" height="3" style={{ animationDelay: `${i * .28}s`, "--drift": `${(i % 2 ? 1 : -1) * (6 + i * 3)}px` } as React.CSSProperties} />)}</g>
      </svg>
      <span className="intro-name" lang={name.lang} dir={name.lang === "ar" ? "rtl" : "ltr"} key={index}>{name.label}</span>
    </div>
  </div>;
}

/** Scene three: a manga page drawn stroke by stroke, then turned. */
export function MangaScene({ turning, wipeFrom }: { turning: boolean; wipeFrom: string }) {
  const stroke = (id: (typeof INK)[number]["id"]) => {
    const step = INK.find(item => item.id === id)!;
    return { style: { "--at": `${step.at}s`, "--draw": `${step.draw}s` } as React.CSSProperties, pathLength: 1 };
  };
  return <div className={"intro-layer intro-manga" + (turning ? " is-turning" : "")} style={{ "--from": wipeFrom } as React.CSSProperties}>
    <div className="intro-page">
      <svg viewBox="0 0 160 104" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <g className="ink-g" fill="none" stroke="#15121b" strokeLinecap="round" strokeLinejoin="round">
          <path className="ink" d="M8 8 H78 V58 H8 Z" strokeWidth="2.6" {...stroke("frame-1")} />
          <path className="ink" d="M84 8 H152 V58 H84 Z" strokeWidth="2.6" {...stroke("frame-2")} />
          <path className="ink" d="M8 64 H152 V96 H8 Z" strokeWidth="2.6" {...stroke("frame-3")} />
        </g>
        <g className="ink-m" fill="none" stroke="#15121b" strokeLinecap="round" strokeLinejoin="round">
          {/* A campfire */}
          <path className="ink" d="M43 18 Q60 36 52 46 Q48 52 43 52 Q36 52 35 44 Q34 36 43 18Z M28 53 L58 53 M30 49 L56 56" strokeWidth="1.2" {...stroke("fire")} />
          {/* A controller and a book */}
          <path className="ink" d="M97 30 h22 a7 7 0 0 1 7 7 v4 a6 6 0 0 1 -10 4 l-2 -2 h-12 l-2 2 a6 6 0 0 1 -10 -4 v-4 a7 7 0 0 1 7 -7Z M104 36 v6 M101 39 h6 M117 37 h.1 M121 41 h.1 M96 50 h18 v6 h-18Z M105 50 v6" strokeWidth="1.2" {...stroke("pad")} />
          {/* A speech bubble */}
          <path className="ink" d="M38 70 H122 Q132 70 132 78 Q132 88 122 88 H78 L66 94 L68 88 H38 Q28 88 28 79 Q28 70 38 70Z" strokeWidth="1.2" {...stroke("bubble")} />
        </g>
        <text className="ink-word" x="80" y="82" textAnchor="middle">Welcome!</text>
        <text className="ink-sfx" x="64" y="30" textAnchor="middle" lang="ja">ドン!</text>
        <text className="ink-chapter" x="150" y="104" textAnchor="end" lang="ja">第一話</text>
      </svg>
    </div>
    <div className="intro-fold" aria-hidden="true" />
  </div>;
}

/** Scene four, experimental: a reactor of rings and coils that powers up. Original artwork. */
export function ReactorScene({ stage }: { stage: "dark" | "flicker" | "spin" | "bloom" }) {
  return <div className="intro-layer intro-reactor" data-stage={stage}>
    <svg className="rx" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <radialGradient id="rx-core"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#bff6ff" /><stop offset="1" stopColor="#3cc8f0" /></radialGradient>
        <linearGradient id="rx-coil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d8fbff" /><stop offset="1" stopColor="#4cc4e6" /></linearGradient>
      </defs>
      <circle className="rx-halo" r="96" fill="none" />
      <g className="rx-outer"><circle r="88" fill="none" stroke="#8fdcf0" strokeWidth="3" />{Array.from({ length: 48 }, (_, i) => <rect key={i} x="-.8" y="-92" width="1.6" height="5" fill="#8fdcf0" transform={`rotate(${i * 7.5})`} />)}</g>
      <circle r="78" fill="#06141c" stroke="#8fdcf0" strokeWidth="2" />
      <g className="rx-coils">{Array.from({ length: 10 }, (_, i) => <rect key={i} className="rx-coil" x="-8" y="-66" width="16" height="24" rx="3" fill="url(#rx-coil)" transform={`rotate(${i * 36})`} />)}</g>
      <circle className="rx-ring" r="38" fill="none" strokeWidth="6" />
      <circle className="rx-ring rx-ring-inner" r="28" fill="none" strokeWidth="2" strokeDasharray="6 5" />
      <circle className="rx-core" r="20" fill="url(#rx-core)" />
    </svg>
    <div className="rx-flash" />
  </div>;
}
