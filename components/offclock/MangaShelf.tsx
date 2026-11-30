"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MANGA } from "@/utils/hobbies";
import { unlock } from "@/utils/game";
import { Music } from "lucide-react";
import { clearChoice, setTrack, useTrack } from "@/utils/music";
import { TRACKS } from "@/utils/tracks";
import { groupOf } from "@/utils/library";
import ThemePlayer from "@/components/offclock/ThemePlayer";
import { tilt, untilt } from "@/utils/tilt";

export default function MangaShelf() {
  const [picked, setPicked] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const playing = useTrack();

  return <div className="manga-block" id="manga">
    <div className="screen-head">
      <div className="hobby-head">
        <h3>Manga stack <span lang="ja" aria-hidden="true">漫画</span></h3>
        <p>{MANGA.length} series on the pile. Tap a cover for its Japanese title and anime song.</p>
      </div>
      <ThemePlayer theme="manga" />
    </div>
    <ul className="manga-covers">{MANGA.map((manga, index) => {
      const key = "manga:" + manga.title;
      const track = TRACKS[key];
      // A cover with a song is open while that song plays, so it stays right after
      // changing tabs or stopping the music elsewhere.
      const sounding = Boolean(playing) && groupOf(playing!) === key;
      const open = track ? sounding : picked === manga.title;
      const song = sounding ? TRACKS[playing!] : track;
      return <motion.li key={manga.title}
        initial={reduced ? false : { opacity: 0, scale: .6, rotate: index % 2 ? -9 : 9 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: .2 }} transition={{ type: "spring", stiffness: 260, damping: 17, delay: (index % 7) * .05 }}>
        <button type="button" className="holo manga-cover" aria-pressed={open} data-playing={sounding || undefined} data-cursor={track ? "PLAY" : "READ"} data-sfx
          onClick={() => {
            setPicked(open ? null : manga.title);
            // Opening a cover starts its song; closing it, or a cover without one, stops the music.
            if (!track) clearChoice("manga");
            else setTrack(open ? null : key);
            unlock("manga");
          }} onPointerMove={tilt} onPointerLeave={untilt}>
          <Image className="cover-art" src={manga.cover} alt={`${manga.title} cover`} width={460} height={690} unoptimized />
          {track && <span className="has-track" aria-hidden="true"><Music size={12} /></span>}
          <span className="manga-native" lang="ja">{manga.native}</span>
        </button>
        <p><strong>{manga.title}</strong><span>{manga.author}</span>{song ? <span className="song">♪ {song.title}</span> : <span className="song is-none">No official track</span>}</p>
      </motion.li>;
    })}</ul>
  </div>;
}
