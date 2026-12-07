"use client";

import { useEffect, useRef, useState } from "react";
import { Play, SkipForward, Volume2, VolumeX } from "lucide-react";
import { BootScene, CampScene, MangaScene, ReactorScene } from "@/components/intro/Scenes";
import { CAMP_HOLD, INK, LOAD_LIMIT, LOAD_MINIMUM, SCENES, TIMES } from "@/utils/intro-config";
import { finishIntro, useIntroMode } from "@/utils/intro-state";
import { isMuted, prefetchSounds, setMuted, sound, unlockSound, useMuted } from "@/utils/intro-sound";

type Phase = "loading" | "ready" | "playing";
type Scene = "boot" | "reactor" | "manga" | "camp";
type Stage = "dark" | "flicker" | "spin" | "bloom";

// A developer can jump to a scene to adjust it: /?intro=replay&at=manga
const jumpTarget = () => new URLSearchParams(location.search).get("at");

/**
 * The opening: a loading screen with Press Start, then an arc reactor, a manga page, and the game world (a campfire).
 * First visits press Start (which also lets the browser play sound); return visits get
 * the quiet, quick version. The markup is part of the page's first HTML, so nothing flashes.
 */
export default function Intro() {
  const mode = useIntroMode();
  const muted = useMuted();
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [scene, setScene] = useState<Scene>("boot");
  const [turning, setTurning] = useState(false);
    const [stage, setStage] = useState<Stage>("dark");
  const [leaving, setLeaving] = useState<"slide" | "fade" | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const active = mode === "full" || mode === "quick";
  const quick = mode === "quick";

  const later = (ms: number, work: () => void) => { timers.current.push(setTimeout(work, ms)); };
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  /** Ends the opening: the sound fades, then the cover slides or fades away. */
  const leave = (how: "slide" | "fade") => {
    clearTimers();
    sound.stopAll(how === "fade" ? .6 : .3);
    setLeaving(how);
    // If the browser holds back the animation (a hidden tab), the opening still ends.
    setTimeout(finishIntro, 1200);
  };

  // While the opening covers the page, the page behind it cannot be tabbed into.
  useEffect(() => {
    if (!active) return;
    const covered = document.querySelectorAll<HTMLElement>("main#top, .site-header, .skip-link");
    covered.forEach(element => element.setAttribute("inert", ""));
    return () => covered.forEach(element => element.removeAttribute("inert"));
  }, [active]);

  // The bar follows real signals: the page's fonts, then the page itself.
  useEffect(() => {
    if (!active) return;
    let fonts = false, loaded = false, shown = 0;
    const begun = performance.now();
    const minimum = quick ? LOAD_MINIMUM.quick : LOAD_MINIMUM.full;
    document.fonts?.ready.then(() => { fonts = true; });
    const onLoad = () => { loaded = true; };
    if (document.readyState === "complete") loaded = true; else window.addEventListener("load", onLoad, { once: true });
    if (!quick) prefetchSounds();
    const tick = setInterval(() => {
      const waited = performance.now() - begun;
      const done = (fonts && loaded && waited >= minimum) || waited >= LOAD_LIMIT;
      const target = done ? 100 : 16 + (fonts ? 40 : 0) + (loaded ? 30 : 0) + Math.min(10, waited / 400);
      shown = Math.min(target, shown + Math.max(.6, (target - shown) * .1));
      setProgress(shown);
      if (shown >= 99.9) {
        clearInterval(tick);
        if (quick) later(TIMES.quick, () => leave("slide"));
        else setPhase("ready");
      }
    }, 40);
    return () => { clearInterval(tick); window.removeEventListener("load", onLoad); };
    // The opening only starts once; leave() and later() read refs and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, quick]);

  // Enter and Space work as soon as Start appears.
  useEffect(() => { if (phase === "ready") start.current?.focus({ preventScroll: true }); }, [phase]);

  // Escape skips.
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") leave("slide"); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, phase]);

  useEffect(() => () => { clearTimers(); sound.stopAll(.1); }, []);

  /** When each part starts, from the scenes that are switched on in the config. */
  const plan = () => {
    const mangaAt = SCENES.reactor ? TIMES.manga : 0;
    const turnAt = mangaAt + TIMES.turn - TIMES.manga;
    const campAt = SCENES.manga ? turnAt + TIMES.turnLength : SCENES.reactor ? TIMES.manga : 0;
    return { mangaAt, turnAt, campAt, finishAt: campAt + CAMP_HOLD };
  };

  /** Plays the opening from a point in time: what is shown, and what is heard. */
  const run = (from = 0) => {
    const at = (ms: number, work: () => void) => { if (ms >= from) later(ms - from, work); };
    const { mangaAt, turnAt, campAt, finishAt } = plan();
    if (SCENES.reactor) {
      at(0, () => { setStage("flicker"); sound.reactor(TIMES.bloom / 1000); });
      at(TIMES.spin, () => setStage("spin"));
      at(TIMES.bloom, () => { setStage("bloom"); sound.bloom(); });
    }
    if (SCENES.manga) {
      at(mangaAt, () => setScene("manga"));
      INK.forEach((step, index) => at(mangaAt + TIMES.mangaInk + step.at * 1000, () => sound.pen(index, step.draw, step.pen)));
      at(turnAt, () => { setTurning(true); sound.flip(0); sound.camp(); });
    } else {
      at(campAt, () => sound.camp());
    }
    at(campAt, () => setScene("camp"));
    at(finishAt, () => leave("fade"));
  };

  const begin = async () => {
    if (phase !== "ready") return;
    setPhase("playing");
    const target = jumpTarget();
    const { mangaAt, turnAt, campAt } = plan();
    const from = target === "camp" ? (SCENES.manga ? turnAt : campAt) : target === "manga" && SCENES.manga ? mangaAt : 0;
    if (!isMuted()) { await unlockSound(); sound.blip(); }
    if (SCENES.reactor && from < mangaAt) setScene("reactor");
    else if (SCENES.manga && from < campAt) setScene("manga");
    if (from >= turnAt && SCENES.manga) { setScene("camp"); setTurning(true); }
    run(from);
  };

  if (!active) return null;

  const bootState = phase === "playing" ? "playing" : phase;
  return <div ref={root} className="intro" role="dialog" aria-modal="true" aria-label="Welcome" data-ready="" data-phase={phase} data-scene={scene}
    data-leaving={leaving ?? undefined} onAnimationEnd={event => { if (event.target === root.current && leaving) finishIntro(); }}>
    {(scene === "boot" || (scene === "camp" && !SCENES.reactor && !SCENES.manga)) && <BootScene progress={progress} state={bootState} />}
    {scene === "reactor" && <ReactorScene stage={stage} />}
    {(turning || scene === "camp") && <CampScene />}
    {scene === "manga" && <MangaScene turning={turning} wipeFrom="50% 50%" />}

    {phase === "ready" && !quick && <div className="intro-start-wrap">
      <button ref={start} type="button" className="intro-start" onClick={begin}>
        <Play size={18} aria-hidden="true" /> PRESS START
      </button>
      <p className="intro-hint">Tap, or press Enter</p>
    </div>}

    {!quick && <div className="intro-controls">
      <button type="button" onClick={() => setMuted(!muted)} aria-pressed={muted} aria-label={muted ? "Turn the intro sound on" : "Turn the intro sound off"} title={muted ? "Sound off" : "Sound on"}>
        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>
      <button type="button" onClick={() => leave("slide")} aria-label="Skip the intro"><SkipForward size={16} aria-hidden="true" />Skip</button>
    </div>}
    {quick && <button type="button" className="intro-quick-skip" onClick={() => leave("slide")} aria-label="Skip the intro">Skip</button>}
  </div>;
}
