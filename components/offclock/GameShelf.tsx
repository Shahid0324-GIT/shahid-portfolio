"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Music } from "lucide-react";
import { Game, GAMES, LIVE_GAMES } from "@/utils/hobbies";
import { unlock } from "@/utils/game";
import { clearChoice, setTrack, useChoice, useTrack } from "@/utils/music";
import { TRACKS } from "@/utils/tracks";
import { groupOf, nameOf } from "@/utils/library";
import { tilt, untilt } from "@/utils/tilt";
import ThemePlayer from "@/components/offclock/ThemePlayer";

export default function GameShelf() {
  const [picked, setPicked] = useState<Game>(GAMES[0]);
  const reduced = useReducedMotion();
  const playing = useTrack();
  const choice = useChoice("game");
  // The last game with a song stays selected, even after changing tabs or stopping it.
  const game = [...GAMES, ...LIVE_GAMES].find(item => choice && "game:" + item.title === groupOf(choice)) ?? picked;
  const playingGame = playing?.startsWith("game:") ? nameOf(playing) : null;
  // The song heard last for this game, or its headline song.
  const track = TRACKS[choice && groupOf(choice) === "game:" + game.title ? choice : "game:" + game.title];
  const select = (item: Game) => {
    const key = "game:" + item.title;
    setPicked(item);
    unlock("library");
    // A second tap stops the song, and so does picking a game without one.
    if (!TRACKS[key]) clearChoice("game");
    else setTrack(playingGame !== item.title ? key : null);
  };
  const label = (item: Game) => item.title + (TRACKS["game:" + item.title] ? `, plays ${TRACKS["game:" + item.title].title}` : "");

  return <div className="game-library">
    <div className="screen-head">
      <div className="hobby-head"><h3>Game library</h3><p>Tap a cover to hear its music. Tap it again to stop.</p></div>
      <ThemePlayer theme="games" />
    </div>
    <p className="now-selected" aria-live="polite">Now selected: <strong>{game.title}</strong><em>{game.note ?? (track ? "♪ " + track.title : "No official track to play")}</em></p>
    <ul className="game-grid">{GAMES.map((item, index) => <motion.li key={item.title}
      initial={reduced ? false : { opacity: 0, y: 50, rotate: index % 2 ? 7 : -7 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: .2 }} transition={{ type: "spring", stiffness: 220, damping: 18, delay: (index % 8) * .05 }}>
      <button type="button" className="holo game-card" aria-pressed={game.title === item.title} data-playing={playingGame === item.title || undefined} aria-label={label(item)} data-cursor={TRACKS["game:" + item.title] ? "PLAY" : "SELECT"} data-sfx
        onClick={() => select(item)} onPointerMove={tilt} onPointerLeave={untilt}>
        <Image className="cover-art" src={item.cover} alt={`${item.edition} cover art`} width={600} height={900} unoptimized />
        <span className="game-slot">SLOT {String(index + 1).padStart(2, "0")}</span>
        {TRACKS["game:" + item.title] && <span className="has-track" aria-hidden="true"><Music size={12} /></span>}
        <span className="game-title">{item.title}</span>
      </button>
    </motion.li>)}</ul>
    <ul className="live-games">{LIVE_GAMES.map(item => <li key={item.title}>
      <button type="button" className="holo live-card" aria-pressed={game.title === item.title} data-playing={playingGame === item.title || undefined} aria-label={label(item)} data-cursor="PLAY" data-sfx
        onClick={() => select(item)} onPointerMove={tilt} onPointerLeave={untilt}>
        <Image className="cover-art" src={item.cover} alt={`${item.title} key art`} width={960} height={720} unoptimized />
        {TRACKS["game:" + item.title] && <span className="has-track" aria-hidden="true"><Music size={12} /></span>}
        <span className="live-caption"><strong>{item.title}</strong><small>{item.edition}</small></span>
      </button>
    </li>)}</ul>
  </div>;
}
