"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Camp from "@/components/game/Camp";
import { SOCIALS } from "@/utils/constants";
import { useIntroDone } from "@/utils/intro-state";

const menu = [
  { label: "Start the quest", hint: "See my work", href: "#projects" },
  { label: "Character sheet", hint: "Who I am", href: "#about" },
  { label: "Off the clock", hint: "Books, manga, games", href: "#offclock" },
  { label: "Skip cutscene", hint: "Resume view", href: "/resume" },
];

export default function Hero() {
  const reduced = useReducedMotion();
  const ready = useIntroDone();
  const items = useRef<(HTMLAnchorElement | null)[]>([]);
  const move = (index: number) => items.current[(index + menu.length) % menu.length]?.focus();

  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-copy">
      <p className="eyebrow hero-eyebrow"><span className="status-dot" /> FULLSTACK ENGINEER · TELANGANA, INDIA</p>
      <h1 id="hero-title">
        <span className="hero-hello">Hey, I&apos;m</span>
        <span className="hero-name" aria-label="Shahid">
          {"SHAHID".split("").map((letter, i) => <motion.span key={i} aria-hidden="true"
            initial={reduced ? false : { y: 80, rotate: -12, opacity: 0 }}
            animate={ready ? { y: 0, rotate: 0, opacity: 1 } : { y: 80, rotate: -12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 15, delay: .08 * i }}
            whileHover={reduced ? undefined : { y: -12, rotate: i % 2 ? 6 : -6 }}>{letter}</motion.span>)}
        </span>
      </h1>
      <p className="hero-description">I build web apps from the interface down to the database. Off the clock it&apos;s games, manga, fantasy books, cooking, Star Wars and Marvel.</p>
      <nav className="start-menu" aria-label="Start menu">
        {menu.map((item, index) => <Link key={item.href} href={item.href} data-sfx
          ref={element => { items.current[index] = element; }}
          onPointerEnter={event => { if (event.pointerType === "mouse") event.currentTarget.focus({ preventScroll: true }); }}
          onKeyDown={event => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            move(index + (event.key === "ArrowDown" ? 1 : -1));
          }}>
          <span className="menu-caret" aria-hidden="true">▶</span><strong>{item.label}</strong><small>{item.hint}</small>
        </Link>)}
      </nav>
      <p className="hero-links"><a href={SOCIALS.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={SOCIALS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p>
    </div>
    <div className="hero-stage">
      <span className="hero-vertical" lang="ja" aria-hidden="true">冒険の書</span>
      <Camp />
      <p className="hero-caption">Every good adventure needs a save point.</p>
    </div>
  </section>;
}
