"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import ChapterHead from "@/components/ChapterHead";
import Sprite, { SpriteName } from "@/components/Sprite";
import GameShelf from "@/components/offclock/GameShelf";
import MangaShelf from "@/components/offclock/MangaShelf";
import Bookshelf from "@/components/offclock/Bookshelf";
import CookingPot from "@/components/offclock/CookingPot";
import ScreenShelf from "@/components/offclock/ScreenShelf";
import Burst, { BurstKind } from "@/components/offclock/Burst";
import DoomsdayClock from "@/components/offclock/DoomsdayClock";
import { AchievementId, unlock } from "@/utils/game";
import { clearPendingTab, pendingTab, TAB_EVENT } from "@/utils/nav";

const tabs: { id: BurstKind; label: string; sprite: SpriteName; color: string; achievement?: AchievementId }[] = [
  { id: "books", label: "Books", sprite: "book", color: "#8a5524" },
  { id: "manga", label: "Manga", sprite: "page", color: "#5b3cc4" },
  { id: "games", label: "Games", sprite: "gamepad", color: "#d7261e" },
  { id: "kitchen", label: "Kitchen", sprite: "pot", color: "#1a6b4a" },
  { id: "starwars", label: "Star Wars", sprite: "star", color: "#2347b5", achievement: "starwars" },
  { id: "mcu", label: "Marvel", sprite: "shield", color: "#b3121b", achievement: "mcu" },
];

export default function OffClock() {
  const [{ active, seed }, setPick] = useState(() => ({ active: pendingTab() ?? "books" as BurstKind, seed: 0 }));
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const top = useRef<HTMLDivElement>(null);

  const select = (id: BurstKind) => {
    setPick(value => ({ active: id, seed: reduced ? 0 : value.seed + 1 }));
    const achievement = tabs.find(tab => tab.id === id)?.achievement;
    if (achievement) unlock(achievement);
  };
  // When the tab bar is stuck to the top, start the new tab from its beginning.
  const rewind = () => {
    const marker = top.current;
    if (marker && marker.getBoundingClientRect().top < 0) marker.scrollIntoView({ block: "start" });
  };

  // So can the guide bot.
  useEffect(() => {
    clearPendingTab();
    const onTab = (event: Event) => {
      clearPendingTab();
      setPick(value => ({ active: (event as CustomEvent<BurstKind>).detail, seed: value.seed + 1 }));
    };
    window.addEventListener(TAB_EVENT, onTab);
    return () => window.removeEventListener(TAB_EVENT, onTab);
  }, []);

  // Links elsewhere on the page, such as the campfire bubbles, can open a tab.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tab]") : null;
      const id = tabs.find(tab => tab.id === link?.dataset.tab)?.id;
      if (id) setPick(value => ({ active: id, seed: value.seed }));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return <section className="off-section" id="offclock" aria-labelledby="off-title">
    <div className="section-shell">
      <ChapterHead episode="第五話" label="Off the clock" id="off-title" title="Side of me that doesn't ship">
        Fantasy books, manga, games, a stove and two film universes. Pick a tab.
      </ChapterHead>
      <DoomsdayClock />
      <div ref={top} className="hobby-top" />
      <div className="hobby-dock">
      <div className="hobby-tabs panel" role="tablist" aria-label="Hobbies">{tabs.map((tab, index) =>
        <button key={tab.id} ref={element => { buttons.current[index] = element; }} type="button" role="tab" id={"hobby-tab-" + tab.id} aria-selected={active === tab.id} aria-controls="hobby-panel" tabIndex={active === tab.id ? 0 : -1} data-sfx data-cursor="OPEN"
          style={{ "--tab": tab.color } as React.CSSProperties}
          onClick={() => { select(tab.id); rewind(); }}
          onKeyDown={event => {
            let next = index;
            if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
            else if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = tabs.length - 1;
            else return;
            event.preventDefault(); select(tabs[next].id); buttons.current[next]?.focus();
          }}>
          {active === tab.id && <motion.span className="hobby-marker" layoutId="hobby-marker" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 28 }} />}
          <Sprite name={tab.sprite} size={30} /><span>{tab.label}</span>
        </button>)}
      </div>
      <Burst kind={active} seed={seed} />
      </div>
      <motion.div key={active} id="hobby-panel" className="hobby-panel" role="tabpanel" aria-labelledby={"hobby-tab-" + active} tabIndex={0}
        initial={reduced || !seed ? false : { opacity: 0, y: 30, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 22 }}>
        {active === "games" && <GameShelf />}
        {active === "manga" && <MangaShelf />}
        {active === "books" && <Bookshelf />}
        {active === "kitchen" && <CookingPot />}
        {(active === "starwars" || active === "mcu") && <ScreenShelf key={active} universe={active} />}
      </motion.div>
      <p className="credits-note">Artwork, posters, music and titles belong to their respective owners. Sources: Steam, the App Store, AniList, Open Library, Wikipedia, TVMaze, YouTube and Apple Music.</p>
    </div>
  </section>;
}
