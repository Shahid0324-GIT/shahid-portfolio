"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Sprite, { SpriteName } from "@/components/Sprite";

export type BurstKind = "games" | "manga" | "books" | "kitchen" | "starwars" | "mcu";

const sprites: Partial<Record<BurstKind, { names: SpriteName[]; colors: string[] }>> = {
  games: { names: ["gamepad", "joystick", "coin", "heart", "gamepad", "joystick"], colors: ["#ff4d5e", "#00c2ff", "#ffb52e", "#8b5cf6", "#22c55e"] },
  books: { names: ["book", "page", "page", "star"], colors: ["#b7791f", "#2f6f5e", "#4c51bf", "#9b2c2c"] },
  kitchen: { names: ["pot", "chili", "heart", "star"], colors: ["#e0452f", "#f59e0b", "#16a34a", "#7c5c46"] },
  mcu: { names: ["hammer", "shield", "bolt", "gem", "gem", "gem"], colors: ["#e23636", "#2563eb", "#facc15", "#a855f7", "#22c55e", "#f97316"] },
};
const bubbles = ["ドン!", "バン!", "ゴゴゴ", "えっ?!", "やった!", "ズバッ", "!!", "ワクワク"];
const sabers = ["#3da9ff", "#4dff7a", "#ff3b3b", "#b975ff"];
const words = ["BOOM!", "WHAM!", "POW!"];
const COUNT = 22;

/** Spreads pieces over the screen without clumping, using fixed steps instead of random numbers. */
const place = (i: number, seed: number) => ({
  left: `${((i * 37 + seed * 13) % 92) + 2}%`,
  top: `${((i * 53 + seed * 29) % 78) + 10}%`,
  animationDelay: `${((i * 7 + seed) % 11) * 45}ms`,
  "--turn": `${((i * 47 + seed * 11) % 60) - 30}deg`,
}) as React.CSSProperties;

function piece(kind: BurstKind, i: number, seed: number) {
  const style = place(i, seed);
  if (kind === "manga") return <span key={i} className={"pop bubble" + (i % 3 === 0 ? " spiky" : "")} style={style} lang="ja">{bubbles[(i + seed) % bubbles.length]}</span>;
  if (kind === "starwars") {
    if (i % 3 !== 0) return <span key={i} className="pop streak" style={style} />;
    return <span key={i} className="pop saber" style={{ ...style, "--blade": sabers[(i / 3 + seed) % sabers.length], "--turn": `${(i % 2 ? 1 : -1) * (25 + (i * 9) % 40)}deg` } as React.CSSProperties}><i /><b /></span>;
  }
  if (kind === "mcu" && i % 7 === 3) return <span key={i} className="pop boom" style={style}>{words[(i + seed) % words.length]}</span>;
  const set = sprites[kind]!;
  return <span key={i} className="pop" style={{ ...style, color: set.colors[(i + seed) % set.colors.length] }}><Sprite name={set.names[(i + seed) % set.names.length]} size={44 + (i % 4) * 14} /></span>;
}

/** A short themed shower shown when a hobby tab is chosen. `seed` changes on every pick. */
export default function Burst({ kind, seed }: { kind: BurstKind; seed: number }) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setDone(seed), 2300);
    return () => clearTimeout(timer);
  }, [seed]);
  // Seed 0 is the first page load, which stays calm.
  if (!seed || done === seed) return null;
  return createPortal(<div key={seed} className="burst" aria-hidden="true">{Array.from({ length: COUNT }, (_, i) => piece(kind, i, seed))}</div>, document.body);
}
