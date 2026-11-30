"use client";

import { ListMusic, Music, Square } from "lucide-react";
import { openLibrary, setTrack, useChoice, useTrack } from "@/utils/music";
import { TRACKS } from "@/utils/tracks";
import { shelfOf } from "@/utils/library";

const themes = {
  books: "books:Harry Potter",
  manga: "manga:One Piece",
  games: "game:Assassin's Creed",
  starwars: "starwars:A New Hope",
  mcu: "mcu:The Avengers",
};

/**
 * The music bar at the top of a hobby tab. While anything plays it names that song and
 * stops it. Otherwise it offers the song last chosen on this tab, or the tab's theme.
 */
export default function ThemePlayer({ theme }: { theme: keyof typeof themes }) {
  const themeKey = themes[theme];
  const shelf = shelfOf(themeKey);
  const current = useTrack();
  const choice = useChoice(shelf);
  const playing = Boolean(current);
  const key = current ?? choice ?? themeKey;
  const track = TRACKS[key];
  const isTheme = key === themeKey;
  const action = playing ? "Stop the music" : isTheme ? "Play the theme" : "Play it again";

  return <div className="theme-player">
    <button type="button" className="theme-button" aria-pressed={playing} onClick={() => setTrack(playing ? null : key)} data-sfx data-cursor={playing ? "STOP" : "PLAY"}>
      <span className={"equalizer" + (playing ? "" : " is-still")} aria-hidden="true"><i /><i /><i /><i /></span>
      <span><strong>{action}</strong><small>{playing ? "Now playing: " : isTheme ? "" : "Selected: "}{track.title} · {track.artist}</small></span>
      {playing ? <Square size={18} aria-hidden="true" /> : <Music size={20} aria-hidden="true" />}
    </button>
    {/* Always takes its space, so the covers below do not jump when music starts. */}
    <div className="theme-links">
      <button type="button" className="theme-list" onClick={() => openLibrary(shelf)} data-sfx><ListMusic size={15} aria-hidden="true" />All songs</button>
      <button type="button" className="theme-switch" disabled={isTheme} onClick={() => setTrack(themeKey)} data-sfx>Play this tab&apos;s theme instead</button>
    </div>
  </div>;
}
