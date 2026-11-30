"use client";

import Image from "next/image";
import { useState } from "react";
import { Play, Square } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { BOOKS } from "@/utils/hobbies";
import { unlock } from "@/utils/game";
import { groupOf } from "@/utils/library";
import { setTrack, useTrack } from "@/utils/music";
import { TRACKS } from "@/utils/tracks";
import { tilt, untilt } from "@/utils/tilt";
import ThemePlayer from "@/components/offclock/ThemePlayer";

export default function Bookshelf() {
  const [open, setOpen] = useState(BOOKS[0].id);
  const reduced = useReducedMotion();
  const series = BOOKS.find(item => item.id === open) ?? BOOKS[0];
  const playing = useTrack();
  const key = "books:" + series.title;
  const sounding = Boolean(playing) && groupOf(playing!) === key;

  return <div className="bookshelf" id="bookshelf">
    <div className="screen-head">
      <div className="hobby-head"><h3>The shelf</h3><p>Three worlds I happily get lost in. Pick a series to lay out every book.</p></div>
      <ThemePlayer theme="books" />
    </div>
    <ul className="series-grid">{BOOKS.map(item => <li key={item.id}>
      <button type="button" className="panel series" aria-pressed={open === item.id} aria-controls="series-books" data-cursor="PULL" data-sfx
        onClick={() => { setOpen(item.id); unlock("shelf"); }}>
        <span className="series-fan" aria-hidden="true">{item.fan.map(position => <span className="book" key={position}>
          <Image src={item.books[position].cover} alt="" width={300} height={460} unoptimized />
        </span>)}</span>
        <strong>{item.title}</strong>
        <small>{item.books.length} books by {item.author}</small>
      </button>
    </li>)}</ul>
    <div className="series-books" id="series-books">
      <div className="series-head">
        <h4 aria-live="polite">{series.title}</h4>
        {TRACKS[key] && <button type="button" className="chip" aria-pressed={sounding} onClick={() => setTrack(sounding ? null : key)} data-sfx>
          {sounding ? <Square size={13} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}{sounding ? "Stop" : "Hear its music"}
        </button>}
      </div>
      <ul className="book-list" key={series.id}>{series.books.map((book, index) => <motion.li key={book.title}
        initial={reduced ? false : { opacity: 0, rotateY: -80, x: -24 }} animate={{ opacity: 1, rotateY: 0, x: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 20, delay: index * .035 }}>
        <div className="holo book-cover" onPointerMove={tilt} onPointerLeave={untilt}>
          <Image className="cover-art" src={book.cover} alt={`${book.title} cover`} width={300} height={450} loading="lazy" unoptimized />
        </div>
        <p><strong>{book.title}</strong><span>{book.label}</span></p>
      </motion.li>)}</ul>
    </div>
  </div>;
}
