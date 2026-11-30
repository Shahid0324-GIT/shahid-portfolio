"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MANGA } from "@/utils/hobbies";
import { unlock } from "@/utils/game";
import { tilt, untilt } from "@/utils/tilt";

export default function MangaShelf() {
  const [picked, setPicked] = useState<string | null>(null);
  const reduced = useReducedMotion();

  return <div className="manga-block" id="manga">
    <div className="hobby-head">
      <h3>Manga stack <span lang="ja" aria-hidden="true">漫画</span></h3>
      <p>{MANGA.length} series on the reading pile. Tap a cover for its Japanese title.</p>
    </div>
    <ul className="manga-covers">{MANGA.map((manga, index) => {
      const open = picked === manga.title;
      return <motion.li key={manga.title}
        initial={reduced ? false : { opacity: 0, scale: .6, rotate: index % 2 ? -9 : 9 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: .2 }} transition={{ type: "spring", stiffness: 260, damping: 17, delay: (index % 7) * .05 }}>
        <button type="button" className="holo manga-cover" aria-pressed={open} data-cursor="READ" data-sfx
          onClick={() => { setPicked(open ? null : manga.title); unlock("manga"); }} onPointerMove={tilt} onPointerLeave={untilt}>
          <Image className="cover-art" src={manga.cover} alt={`${manga.title} cover`} width={460} height={690} unoptimized />
          <span className="manga-native" lang="ja">{manga.native}</span>
        </button>
        <p><strong>{manga.title}</strong><span>{manga.author}</span></p>
      </motion.li>;
    })}</ul>
  </div>;
}
