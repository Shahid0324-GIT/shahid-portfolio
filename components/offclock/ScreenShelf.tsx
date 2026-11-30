"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Music } from "lucide-react";
import { Kind, MCU, STAR_WARS } from "@/utils/screen";
import { groupOf } from "@/utils/library";
import { setTrack, useTrack } from "@/utils/music";
import { TRACKS } from "@/utils/tracks";
import ThemePlayer from "@/components/offclock/ThemePlayer";
import { tilt, untilt } from "@/utils/tilt";

const universes = {
  starwars: { heading: "A galaxy far, far away", line: "Films and shows, in the order they came out. All watched.", titles: STAR_WARS },
  mcu: { heading: "Marvel Cinematic Universe", line: "From the first suit of armour to the latest series. All watched.", titles: MCU },
};
const plural: Record<Kind, string> = { Film: "Films", Series: "Series", Special: "Specials", Shorts: "Shorts" };

export default function ScreenShelf({ universe }: { universe: keyof typeof universes }) {
  const { heading, line, titles } = universes[universe];
  const [filter, setFilter] = useState<Kind | "All">("All");
  const reduced = useReducedMotion();
  const playing = useTrack();
  const kinds = (Object.keys(plural) as Kind[]).filter(kind => titles.some(item => item.kind === kind));
  const shown = filter === "All" ? titles : titles.filter(item => item.kind === filter);

  return <div className={"screen " + universe}>
    <div className="screen-head">
      <div className="hobby-head"><h3>{heading}</h3><p>{line} Tap a poster to hear its music.</p></div>
      <ThemePlayer theme={universe} />
    </div>
    <div className="screen-filters" role="group" aria-label="Filter by type">
      {(["All", ...kinds] as const).map(kind => <button key={kind} type="button" className="chip" aria-pressed={filter === kind} onClick={() => setFilter(kind)} data-sfx>
        {kind === "All" ? "Everything" : plural[kind]}<small>{kind === "All" ? titles.length : titles.filter(item => item.kind === kind).length}</small>
      </button>)}
    </div>
    <ul className="posters">{shown.map((item, index) => {
      // Two titles share a name, so those keys also say which type they are.
      const twice = titles.filter(other => other.title === item.title).length > 1;
      const key = `${universe}:${item.title}${twice ? ` (${item.kind})` : ""}`;
      const track = TRACKS[key];
      const sounding = Boolean(playing) && groupOf(playing!) === key;
      const art = <>
        <Image className="cover-art" src={item.poster} alt={`${item.title} poster`} width={260} height={385} unoptimized />
        <span className="poster-kind">{item.kind}</span>
        {track && <span className="has-track" aria-hidden="true"><Music size={12} /></span>}
      </>;
      return <motion.li key={`${filter}-${item.title}-${item.year}-${item.kind}`}
        initial={reduced ? false : { opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }}
        transition={{ type: "spring", stiffness: 240, damping: 20, delay: (index % 8) * .04 }}>
        {track
          ? <button type="button" className="holo poster" aria-pressed={sounding} data-playing={sounding || undefined} aria-label={`${item.title}, plays ${track.title}`} data-cursor={sounding ? "STOP" : "PLAY"} data-sfx
              onClick={() => setTrack(sounding ? null : key)} onPointerMove={tilt} onPointerLeave={untilt}>{art}</button>
          : <div className="holo poster" onPointerMove={tilt} onPointerLeave={untilt}>{art}</div>}
        <p><strong>{item.title}</strong><span>{item.year}</span>{sounding && <span className="song">♪ {TRACKS[playing!].title}</span>}</p>
      </motion.li>;
    })}</ul>
  </div>;
}
