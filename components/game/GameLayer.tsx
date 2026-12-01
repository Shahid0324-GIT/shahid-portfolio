"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { ACHIEVEMENTS, ACHIEVEMENT_EVENT, AchievementId, unlock } from "@/utils/game";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const SOUNDS = ["ドン!", "バン!", "キラッ", "シュッ", "ポン!"];

type Burst = { id: number; x: number; y: number; word: string };

// Achievements are remembered in this browser, so each one is announced only once.
const SEEN_KEY = "shahid-achievements";
const saved = (): AchievementId[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((id): id is AchievementId => Object.hasOwn(ACHIEVEMENTS, id)) : [];
  } catch { return []; }
};

export default function GameLayer() {
  const isResume = usePathname() === "/resume";
  // The resume view stays quiet for quick reading.
  return isResume ? null : <Layer />;
}

function Layer() {
  const [queue, setQueue] = useState<{ id: AchievementId; number: number }[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [rain, setRain] = useState(false);
  const seen = useRef(new Set<AchievementId>());
  const cursor = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onUnlock = (event: Event) => {
      const id = (event as CustomEvent<AchievementId>).detail;
      // Read each time, so another open tab's progress counts too.
      saved().forEach(item => seen.current.add(item));
      if (seen.current.has(id)) return;
      seen.current.add(id);
      try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen.current])); } catch { /* Without storage it is remembered for this visit. */ }
      const number = seen.current.size;
      setQueue(list => [...list, { id, number }]);
    };
    window.addEventListener(ACHIEVEMENT_EVENT, onUnlock);
    return () => window.removeEventListener(ACHIEVEMENT_EVENT, onUnlock);
  }, []);

  const current = queue[0];
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setQueue(list => list.slice(1)), 2600);
    return () => clearTimeout(timer);
  }, [current]);

  useEffect(() => {
    let step = 0;
    let timer: ReturnType<typeof setTimeout>;
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      step = key === KONAMI[step] ? step + 1 : key === KONAMI[0] ? 1 : 0;
      if (step !== KONAMI.length) return;
      step = 0;
      unlock("konami");
      setRain(true);
      clearTimeout(timer);
      timer = setTimeout(() => setRain(false), 6000);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); clearTimeout(timer); };
  }, []);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const onClick = (event: MouseEvent) => {
      // Keyboard activation has no pointer position, so it gets no burst.
      if (reduced.matches || event.detail === 0) return;
      if (!(event.target instanceof Element) || !event.target.closest("[data-sfx]")) return;
      const burst = { id: ++id, x: event.clientX, y: event.clientY, word: SOUNDS[id % SOUNDS.length] };
      setBursts(list => [...list, burst]);
      const timer = setTimeout(() => { setBursts(list => list.filter(item => item.id !== burst.id)); timers.delete(timer); }, 700);
      timers.add(timer);
    };
    document.addEventListener("click", onClick, true);
    return () => { document.removeEventListener("click", onClick, true); timers.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    const ring = cursor.current;
    if (!ring || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = -100, y = -100, cx = -100, cy = -100, frame = 0;
    const follow = () => {
      cx += (x - cx) * .22;
      cy += (y - cy) * .22;
      ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > .2 ? requestAnimationFrame(follow) : 0;
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX; y = event.clientY;
      ring.dataset.on = "true";
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("a, button, summary, [data-cursor]") : null;
      ring.dataset.hot = target ? "true" : "false";
      if (label.current) label.current.textContent = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
      if (!frame) frame = requestAnimationFrame(follow);
    };
    const onLeave = () => { ring.dataset.on = "false"; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave); };
  }, []);

  return <>
    <div ref={cursor} className="cursor-ring" aria-hidden="true"><i /><span ref={label} /></div>
    {bursts.map(burst => <span key={burst.id} className="sfx" style={{ left: burst.x, top: burst.y }} aria-hidden="true">{burst.word}</span>)}
    <div className="toast-region" role="status" aria-live="polite">
      <AnimatePresence mode="wait">{current && <motion.div key={current.id} className="toast" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 24 }}>
        <Trophy size={22} aria-hidden="true" />
        <div><small>ACHIEVEMENT {current.number} / {Object.keys(ACHIEVEMENTS).length}</small><strong>{ACHIEVEMENTS[current.id].title}</strong><span>{ACHIEVEMENTS[current.id].text}</span></div>
      </motion.div>}</AnimatePresence>
    </div>
    {rain && <div className="petal-rain" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 12) * .22}s`, animationDuration: `${3 + (i % 5) * .5}s` }} />)}</div>}
  </>;
}
