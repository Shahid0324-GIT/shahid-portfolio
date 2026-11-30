"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { INGREDIENTS } from "@/utils/hobbies";
import { unlock } from "@/utils/game";

const styles = ["Slow-simmered", "Smoky", "Spiced", "Golden", "Midnight"];
const dishes = ["Stew", "Curry", "Broth", "Biryani", "Ramen"];

export default function CookingPot() {
  const [added, setAdded] = useState<string[]>([]);
  const [dish, setDish] = useState("");
  const [cooking, setCooking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduced = useReducedMotion();
  useEffect(() => () => clearTimeout(timer.current), []);

  const toggle = (name: string) => {
    setDish("");
    setAdded(list => list.includes(name) ? list.filter(item => item !== name) : list.length < 4 ? [...list, name] : list);
  };
  const cook = () => {
    setCooking(true);
    timer.current = setTimeout(() => {
      const seed = added.join("").length;
      setDish(`${styles[seed % styles.length]} ${added[0]} ${dishes[(seed + added.length) % dishes.length]}`);
      setCooking(false);
      unlock("cook");
    }, reduced ? 0 : 1300);
  };
  const soup = INGREDIENTS.find(item => item.name === added[added.length - 1])?.color ?? "var(--hill-far)";

  return <div className="kitchen" id="kitchen">
    <div className="hobby-head"><h3>The kitchen</h3><p>I like to cook. Toss up to four ingredients in and see what comes out.</p></div>
    <div className="panel pot-panel">
      <div className="ingredients">{INGREDIENTS.map(item => <button key={item.name} type="button" className="chip" aria-pressed={added.includes(item.name)} disabled={cooking || (added.length >= 4 && !added.includes(item.name))} onClick={() => toggle(item.name)} data-sfx data-cursor="ADD">
        <i style={{ background: item.color }} />{item.name}
      </button>)}</div>
      <div className={"pot-stage" + (cooking ? " is-cooking" : "")}>
        <AnimatePresence>{added.map((name, index) => <motion.span key={name} className="drop"
          initial={reduced ? false : { y: -110, x: (index - 1.5) * 46, opacity: 0, rotate: -40 }} animate={{ y: 0, x: (index - 1.5) * 38, opacity: 1, rotate: (index - 1.5) * 9 }} exit={{ y: -80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 190, damping: 13 }} style={{ background: INGREDIENTS.find(item => item.name === name)?.color }}>{name}</motion.span>)}</AnimatePresence>
        <svg viewBox="0 0 240 170" aria-hidden="true">
          <g className="pot-steam" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path d="M84 46q-14-14 0-26" /><path d="M120 42q14-16 0-32" /><path d="M156 46q-14-14 0-26" /></g>
          <g stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round">
            <path d="M44 70H24a12 12 0 0 0 0 24h24M196 70h20a12 12 0 0 1 0 24h-24" fill="none" />
            <path d="M40 66H200L188 142Q184 160 164 160H76Q56 160 52 142Z" fill="var(--pot)" />
            <ellipse cx="120" cy="66" rx="82" ry="16" fill={soup} />
          </g>
          <g className="pot-bubbles" fill="#fff" opacity=".65"><circle cx="90" cy="64" r="5" /><circle cx="124" cy="70" r="7" /><circle cx="154" cy="63" r="4" /></g>
        </svg>
      </div>
      <button type="button" className="button button-hot" onClick={cook} disabled={!added.length || cooking} data-sfx>{cooking ? "Simmering…" : "Cook it"}</button>
      <p className="dish" aria-live="polite">{dish ? <>You made: <strong>{dish}</strong></> : added.length ? `${added.length} / 4 in the pot` : "The pot is empty."}</p>
    </div>
  </div>;
}
