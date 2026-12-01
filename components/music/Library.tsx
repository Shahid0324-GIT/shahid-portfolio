"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, Search, Square, X } from "lucide-react";
import { GROUPS, Shelf, SHELVES, shelfOf } from "@/utils/library";
import { closeLibrary, toggleTrack, useTrack } from "@/utils/music";
import { clean } from "@/utils/music-search";
import { TRACKS } from "@/utils/tracks";

/** Every song on the site, by shelf and title. `from` is the shelf to open on. */
export default function Library({ from }: { from: string }) {
  const playing = useTrack();
  const reduced = useReducedMotion();
  const [shelf, setShelf] = useState<Shelf>(() => SHELVES.find(item => item.id === from)?.id ?? SHELVES.find(item => playing && item.id === shelfOf(playing))?.id ?? "game");
  const [query, setQuery] = useState("");
  const panel = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    // Start at the song that is playing.
    list.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "center" });
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeLibrary(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); before?.focus({ preventScroll: true }); };
  }, []);

  // A search looks through every shelf, by title, song or artist.
  const words = clean(query).split(" ").filter(Boolean);
  const groups = GROUPS.flatMap(group => {
    if (!words.length) return group.shelf === shelf ? [group] : [];
    const tracks = group.tracks.filter(key => {
      const text = clean(`${group.name} ${TRACKS[key].title} ${TRACKS[key].artist}`);
      return words.every(word => text.includes(word));
    });
    return tracks.length ? [{ ...group, tracks }] : [];
  });

  return <motion.aside ref={panel} className="tracklist" role="dialog" aria-label="Track list" tabIndex={-1} data-lenis-prevent
    initial={reduced ? false : { x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
    <header className="tracklist-head">
      <div><h2>Track list</h2><button type="button" onClick={closeLibrary} aria-label="Close the track list" title="Close"><X size={18} /></button></div>
      <label className="tracklist-search">
        <Search size={16} aria-hidden="true" /><span className="sr-only">Search all songs</span>
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a title, song or artist" />
      </label>
      <div className="tracklist-shelves" role="group" aria-label="Shelf">{SHELVES.map(item =>
        <button key={item.id} type="button" aria-pressed={!words.length && shelf === item.id}
          onClick={() => { setShelf(item.id); setQuery(""); list.current?.scrollTo({ top: 0 }); }}>{item.label}</button>)}
      </div>
    </header>
    <div className="tracklist-songs" ref={list}>
      {!groups.length && <p className="tracklist-empty">No songs match “{query}”. Try a title or an artist.</p>}
      {groups.map(group => <section key={group.key} aria-label={group.name}>
        <h3>{group.name}{words.length > 0 && <small>{SHELVES.find(item => item.id === group.shelf)?.label}</small>}</h3>
        <ul>{group.tracks.map(key => {
          const track = TRACKS[key];
          const on = playing === key;
          return <li key={key}>
            <button type="button" aria-pressed={on} onClick={() => toggleTrack(key)}>
              {on ? <Square size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span><strong>{track.title}</strong><small>{track.artist}</small></span>
              <em>{track.youtube ? track.short ? "Short" : "Full" : "30s"}</em>
            </button>
          </li>;
        })}</ul>
      </section>)}
    </div>
  </motion.aside>;
}
