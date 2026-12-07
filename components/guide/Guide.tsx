"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import ByteSprite, { Mood } from "@/components/guide/ByteSprite";
import { startMatcher, useMatcher } from "@/utils/matcher";
import { useIntroDone } from "@/utils/intro-state";
import { useTrack } from "@/utils/music";

// The chat window is only downloaded once a visitor clicks the bot.
const ByteChat = dynamic(() => import("@/components/guide/ByteChat"), { ssr: false });

const GREETINGS = [
  "Ask me anything about Shahid's work!",
  "Curious about the projects? Ask me.",
  "Say \"play Iron Man\" and I'll find the song.",
];
const GREETED_KEY = "shahid-byte-greeted";
const TRICKS = ["hop", "spin", "wiggle", "clap"] as const;
const ICONS: Mood[] = ["game", "book", "pot", "music"];

const greeted = () => { try { return sessionStorage.getItem(GREETED_KEY) === "yes"; } catch { return false; } };
const markGreeted = () => { try { sessionStorage.setItem(GREETED_KEY, "yes"); } catch { /* It may greet again. */ } };

/** Starts the matcher's download once the page itself has finished loading. */
function useBackgroundDownload() {
  useEffect(() => {
    // Visitors saving data, or on a very slow connection, download it only if they open the chat.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;
    let timer: ReturnType<typeof setTimeout>;
    const begin = () => { timer = setTimeout(startMatcher, 1500); };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("load", begin); };
  }, []);
}

/** When the download finishes: a little jump, then a few speech bubbles, once per visit. */
function useGreeting(ready: boolean, quiet: boolean) {
  const [greeting, setGreeting] = useState("");
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (!ready || quiet || greeted()) return;
    const timers = [
      setTimeout(() => { setCelebrating(true); setGreeting("I'm ready! " + GREETINGS[0]); }, 800),
      setTimeout(() => setCelebrating(false), 3200),
      setTimeout(() => setGreeting(""), 8800),
      ...GREETINGS.slice(1).flatMap((line, index) => {
        const at = 40_000 * (index + 1);
        return [setTimeout(() => setGreeting(line), at), setTimeout(() => setGreeting(""), at + 6000)];
      }),
      setTimeout(markGreeted, 40_000 * (GREETINGS.length - 1) + 6000),
    ];
    return () => { timers.forEach(clearTimeout); setGreeting(""); setCelebrating(false); };
  }, [ready, quiet]);

  const dismiss = () => { markGreeted(); setGreeting(""); setCelebrating(false); };
  return { greeting, celebrating, dismiss };
}

/** Every few seconds Byte does something: a hop, a flip, or a different icon on its screen. */
function useIdlePlay(active: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setStep(value => value + 1), 3500);
    return () => clearInterval(timer);
  }, [active]);
  // Odd steps play; even steps rest.
  const turn = (step - 1) / 2;
  const playingNow = active && step % 2 === 1;
  return {
    trick: playingNow ? TRICKS[turn % TRICKS.length] : undefined,
    icon: playingNow ? ICONS[turn % ICONS.length] : undefined,
  };
}

function Byte() {
  const [open, setOpen] = useState(false);
  const [woken, setWoken] = useState(false);
  const playing = useTrack();
  const matcher = useMatcher();
  const reduced = useReducedMotion();
  useBackgroundDownload();
  const introDone = useIntroDone();
  const { greeting, celebrating, dismiss } = useGreeting(introDone && (matcher.stage === "ready" || matcher.stage === "off"), open);
  const { trick, icon } = useIdlePlay(!open && !reduced && !celebrating && matcher.stage !== "loading");
  const mood: Mood = matcher.stage === "loading" ? "loading" : celebrating ? "talking" : playing ? "music" : icon ?? "idle";
  const show = () => { dismiss(); setWoken(true); setOpen(true); };

  return <>
    {!open && <div className="byte-dock">
      <AnimatePresence>{greeting && <motion.div key={greeting} className="byte-greeting"
        initial={reduced ? false : { opacity: 0, x: 20, scale: .6 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={reduced ? { opacity: 0 } : { opacity: 0, scale: .7 }}
        transition={{ type: "spring", stiffness: 380, damping: 20 }}>
        <button type="button" onClick={show}>{greeting}</button>
        <button type="button" className="byte-greeting-close" onClick={dismiss} aria-label="Dismiss"><X size={12} /></button>
      </motion.div>}</AnimatePresence>
      <button type="button" className="byte-toggle" data-trick={celebrating ? "cheer" : trick} data-sfx data-cursor="CHAT" aria-haspopup="dialog" aria-label="Chat with Byte, the guide bot" onClick={show}>
        {!greeting && <span className="byte-hint" aria-hidden="true">{matcher.stage === "loading" ? "Getting ready…" : "Ask Byte"}</span>}
        {celebrating && <span className="byte-sparks" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ "--angle": `${i * 36}deg` } as React.CSSProperties} />)}</span>}
        <ByteSprite mood={mood} share={matcher.share} />
      </button>
    </div>}
    {/* It stays mounted after closing, so the conversation is still there next time. */}
    {woken && <ByteChat open={open} onClose={() => setOpen(false)} />}
  </>;
}

export default function Guide() {
  // The resume view stays quiet for quick reading.
  return usePathname() === "/resume" ? null : <Byte />;
}
