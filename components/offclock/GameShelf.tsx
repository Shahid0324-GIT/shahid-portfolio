"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GAMES } from "@/utils/hobbies";
import { unlock } from "@/utils/game";
import { tilt, untilt } from "@/utils/tilt";

export default function GameShelf() {
  const [selected, setSelected] = useState(0);
  const reduced = useReducedMotion();
  const game = GAMES[selected];

  return <div className="library">
    <div className="hobby-head"><h3>Game library</h3><p>Pick a save slot. Move your cursor over a cover to catch the light.</p></div>
    <p className="now-selected" aria-live="polite">Now selected: <strong>{game.title}</strong>{game.note && <em>{game.note}</em>}</p>
    <ul className="game-grid">{GAMES.map((item, index) => <motion.li key={item.title}
      initial={reduced ? false : { opacity: 0, y: 50, rotate: index % 2 ? 7 : -7 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: .2 }} transition={{ type: "spring", stiffness: 220, damping: 18, delay: (index % 6) * .06 }}>
      <button type="button" className={"holo game-card" + (item.square ? " is-square" : "")} aria-pressed={selected === index} aria-label={item.title} data-cursor="SELECT" data-sfx
        onClick={() => { setSelected(index); unlock("library"); }} onPointerMove={tilt} onPointerLeave={untilt}>
        {item.square && <Image className="cover-blur" src={item.cover} alt="" fill sizes="200px" unoptimized />}
        <Image className="cover-art" src={item.cover} alt={`${item.edition} cover art`} width={item.square ? 512 : 600} height={item.square ? 512 : 900} unoptimized />
        <span className="game-slot">SLOT {String(index + 1).padStart(2, "0")}</span>
        <span className="game-title">{item.title}</span>
      </button>
    </motion.li>)}</ul>
  </div>;
}
