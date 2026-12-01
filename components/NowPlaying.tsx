"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ListMusic, Minimize2, Minus, Pause, Play, Plus, SkipBack, SkipForward, Video as VideoIcon, X } from "lucide-react";
import { groupOf, GROUPS, nameOf, neighbour } from "@/utils/library";
import { closeLibrary, openLibrary, setTrack, useLibrary, useTrack } from "@/utils/music";
import { clearFrame, reportFrame } from "@/utils/doomsday-time";
import { Track, TRACKS } from "@/utils/tracks";

// The track list is only downloaded when someone opens it.
const Library = dynamic(() => import("@/components/music/Library"), { ssr: false });

// Video sizes, smallest first. YouTube does not allow a player under 200px tall.
const SIZES = [
  { id: "s", name: "small" },
  { id: "m", name: "medium" },
  { id: "l", name: "large" },
];
const SIZE_KEY = "shahid-player-size";
const YOUTUBE = "https://www.youtube-nocookie.com";

const savedSize = () => {
  try {
    const found = SIZES.findIndex(size => size.id === localStorage.getItem(SIZE_KEY));
    return found < 0 ? 0 : found;
  } catch { return 0; }
};

const PHONE = "(max-width: 760px)";
const usePhone = () => useSyncExternalStore(
  changed => {
    const query = matchMedia(PHONE);
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  },
  () => matchMedia(PHONE).matches,
  () => false,
);
const clock = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, "0")}`;

type SlimProps = { track: Track; paused: boolean; setPaused: (paused: boolean) => void; onPrevious: () => void; onNext: () => void };

/**
 * The phone player: just controls, playing the 30-second preview. YouTube does not
 * allow its video to be hidden while it plays, so full songs open the video instead.
 */
function Slim({ track, paused, setPaused, onPrevious, onNext }: SlimProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState({ now: 0, length: 30 });

  // The same audio element moves on to each new song, which phones are happier to allow.
  useEffect(() => { audio.current?.play().catch(() => setPaused(true)); }, [track.preview, setPaused]);

  const toggle = () => {
    const player = audio.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => setPaused(true));
    else player.pause();
  };

  return <div className="player-slim">
    <audio ref={audio} src={track.preview} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onEnded={onNext}
      onTimeUpdate={event => setTime({ now: event.currentTarget.currentTime, length: event.currentTarget.duration || 30 })} />
    <button type="button" onClick={onPrevious} aria-label="Previous song" title="Previous"><SkipBack size={16} /></button>
    <button type="button" className="is-main" onClick={toggle} aria-label={paused ? "Play" : "Pause"} title={paused ? "Play" : "Pause"}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
    <button type="button" onClick={onNext} aria-label="Next song" title="Next"><SkipForward size={16} /></button>
    <div className="player-progress">
      <span className="player-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, time.now / time.length * 100)}%` }} /></span>
      <p><span>{clock(time.now)} · 30s preview</span>{track.apple && <a href={track.apple} target="_blank" rel="noopener noreferrer">Apple Music</a>}</p>
    </div>
  </div>;
}

/** The YouTube video, telling us when it finishes so the next song can start. */
function Video({ track, onEnd }: { track: Track; onEnd: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let heard = false, ended = false;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE || event.source !== frame.current?.contentWindow) return;
      heard = true;
      try {
        const { event: type, info } = JSON.parse(event.data);
        // The countdown follows the picture while the live clock plays.
        if (track.live && typeof info?.mediaReferenceTime === "number") reportFrame(info.mediaReferenceTime);
        // 0 means the video has ended.
        if (!ended && (type === "onStateChange" ? info : info?.playerState) === 0) { ended = true; onEnd(); }
      } catch { /* Not a player message. */ }
    };
    window.addEventListener("message", onMessage);
    // The player starts reporting once it has been greeted.
    const greet = setInterval(() => {
      if (heard) return clearInterval(greet);
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", channel: "widget" }), YOUTUBE);
    }, 500);
    return () => { clearInterval(greet); window.removeEventListener("message", onMessage); clearFrame(); };
  }, [onEnd, track.live]);

  // YouTube needs the player visible, at least 200px tall, and told which site embeds it.
  return <iframe ref={frame} className="player-video" title={`${track.title} by ${track.artist}`} src={`${YOUTUBE}/embed/${track.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />;
}

function Player({ track, onEnd }: { track: Track; onEnd: () => void }) {
  const [preview, setPreview] = useState(!track.youtube);

  return <>
    {preview
      ? <div className="player-preview">
          <audio src={track.preview} autoPlay controls onEnded={onEnd} />
          <p>30-second preview from Apple Music.</p>
        </div>
      : <Video track={track} onEnd={onEnd} />}
    <div className="player-links">
      {track.youtube && track.preview && <button type="button" onClick={() => setPreview(value => !value)}>{preview ? "Play the full video" : "Not playing? Try the preview"}</button>}
      {track.short && !preview && <span>Short official cut</span>}
      {track.apple && <a href={track.apple} target="_blank" rel="noopener noreferrer">Apple Music</a>}
      {track.youtube && <a href={`https://www.youtube.com/watch?v=${track.youtube}`} target="_blank" rel="noopener noreferrer">YouTube</a>}
    </div>
  </>;
}

/** Floating player. It stays while you browse and stops on the resume view. */
export default function NowPlaying() {
  const key = useTrack();
  const library = useLibrary();
  const reduced = useReducedMotion();
  const isResume = usePathname() === "/resume";
  const track = key ? TRACKS[key] : undefined;
  // Nothing renders until a visitor picks a song, so reading storage here is safe.
  const [picked, setPicked] = useState<number | null>(null);
  const phone = usePhone();
  /** On a phone, whether the visitor asked for the video. */
  const [video, setVideo] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => { if (isResume) { setTrack(null); closeLibrary(); } }, [isResume]);
  // Other floating things, such as the guide bot, move above the player on phones.
  const measure = useCallback((player: HTMLElement | null) => {
    if (!player) return;
    const root = document.documentElement.style;
    const watch = new ResizeObserver(() => root.setProperty("--player-height", player.offsetHeight + "px"));
    watch.observe(player);
    return () => { watch.disconnect(); root.removeProperty("--player-height"); };
  }, []);
  const next = useCallback(() => { if (key) setTrack(neighbour(key, 1)); }, [key]);
  const previous = () => { if (key) setTrack(neighbour(key, -1)); };

  if (isResume) return null;
  const list = library !== null && <Library from={library} />;
  if (!key || !track) return <>{list}</>;

  const size = picked ?? savedSize();
  const resize = (step: number) => {
    const to = Math.min(SIZES.length - 1, Math.max(0, size + step));
    setPicked(to);
    try { localStorage.setItem(SIZE_KEY, SIZES[to].id); } catch { /* The size still changes without storage. */ }
  };
  const songs = GROUPS.find(group => group.key === groupOf(key))?.tracks ?? [key];
  // A song with no preview can only be heard as a video.
  const slim = phone && Boolean(track.preview) && (!video || !track.youtube);
  const listButton = <button type="button" onClick={() => library === null ? openLibrary() : closeLibrary()} aria-pressed={library !== null} aria-label="Track list" title="Track list"><ListMusic size={16} /></button>;

  // No exit animation: stopping must silence the player at once.
  return <>
    {list}
    <motion.aside ref={measure} className="now-playing" data-size={phone ? "s" : SIZES[size].id} aria-label="Music player" data-lenis-prevent
      initial={reduced ? false : { y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}>
      <div className="player-head">
        <span className={"equalizer" + (slim && paused ? " is-still" : "")} aria-hidden="true"><i /><i /><i /><i /></span>
        <p aria-live="polite"><strong>{track.title}</strong><span>{phone && !track.live ? `${songs.indexOf(key) + 1} of ${songs.length} · ${track.artist}` : track.artist}</span></p>
        {phone && <>
          {track.youtube && track.preview && <button type="button" className="player-full" onClick={() => setVideo(value => !value)}>
            {slim ? <><VideoIcon size={15} aria-hidden="true" />Full song</> : <><Minimize2 size={14} aria-hidden="true" />Slim</>}
          </button>}
          {listButton}
        </>}
        <button type="button" onClick={() => setTrack(null)} aria-label="Stop the music" title="Stop"><X size={18} /></button>
      </div>
      {slim ? <Slim track={track} paused={paused} setPaused={setPaused} onPrevious={previous} onNext={next} /> : <>
      <div className="player-controls">
        {/* A live stream has nothing to skip to. */}
        {track.live ? <p><strong>Avengers: Doomsday</strong><span>Live countdown on YouTube</span></p> : <>
          <button type="button" onClick={previous} aria-label="Previous song" title="Previous"><SkipBack size={16} /></button>
          <button type="button" onClick={next} aria-label="Next song" title="Next"><SkipForward size={16} /></button>
          <p><strong>{nameOf(key)}</strong><span>Song {songs.indexOf(key) + 1} of {songs.length}</span></p>
        </>}
        {!phone && listButton}
        {!phone && track.youtube && <>
          <button type="button" onClick={() => resize(-1)} disabled={size === 0} aria-label="Make the player smaller" title="Smaller"><Minus size={16} /></button>
          <button type="button" onClick={() => resize(1)} disabled={size === SIZES.length - 1} aria-label="Make the player larger" title="Larger"><Plus size={16} /></button>
          <span className="sr-only" aria-live="polite">Player size: {SIZES[size].name}</span>
        </>}
      </div>
      {/* The video is only restyled when resized, so the song keeps playing. */}
      <Player key={key} track={track} onEnd={next} />
      </>}
    </motion.aside>
  </>;
}
