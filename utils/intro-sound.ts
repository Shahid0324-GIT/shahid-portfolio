"use client";

import { useSyncExternalStore } from "react";
import { LEVELS, PEN_SLICES } from "@/utils/intro-config";
import { MUTE_KEY } from "@/utils/intro-state";

// The opening's sounds. Seven are CC0 recordings in public/intro (credits in
// public/projects/SOURCES.md); the thump, whoosh and blips below are made here in code.
const FILES = {
  boot: "boot.mp3", fantasy: "fantasy.mp3", fire: "fire.ogg", pen: "pen.ogg",
  flip1: "flip-1.ogg", flip2: "flip-2.ogg", flip3: "flip-3.ogg", reactor: "reactor.ogg", hum: "hum.mp3",
} as const;
type Name = keyof typeof FILES;

const raw = new Map<Name, Promise<ArrayBuffer>>();
const decoded = new Map<Name, Promise<AudioBuffer>>();
let context: AudioContext | null = null;
let out: GainNode;
let penBus: BiquadFilterNode;
let noise: AudioBuffer;

type Voice = { stop: (fade: number) => void };
const voices = new Set<Voice>();
const channels: Partial<Record<Name, Voice>> = {};

const listeners = new Set<() => void>();
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch { /* Sound stays on. */ }

export const isMuted = () => muted;
export const useMuted = () => useSyncExternalStore(
  listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  () => muted,
  () => false,
);
export function setMuted(value: boolean) {
  muted = value;
  try { localStorage.setItem(MUTE_KEY, value ? "1" : "0"); } catch { /* Not remembered. */ }
  if (context) out.gain.setTargetAtTime(value ? 0 : LEVELS.master, context.currentTime, .05);
  listeners.forEach(listener => listener());
}

/** Starts downloading the files. Nothing plays, and no sound is allowed yet. */
export function prefetchSounds() {
  (Object.keys(FILES) as Name[]).forEach(name => {
    if (!raw.has(name)) raw.set(name, fetch(`/intro/${FILES[name]}`).then(response => response.arrayBuffer()));
  });
}

function decode(name: Name) {
  if (!decoded.has(name)) {
    prefetchSounds();
    decoded.set(name, raw.get(name)!.then(bytes => context!.decodeAudioData(bytes.slice(0))));
  }
  return decoded.get(name)!;
}

/**
 * Must be called from a tap or key press: browsers only allow sound after one. Returns once
 * the first sound is ready, and keeps decoding the rest in the background.
 */
export async function unlockSound() {
  if (!context) {
    const Audio = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    context = new Audio();
    out = context.createGain();
    out.gain.value = muted ? 0 : LEVELS.master;
    // A limiter, so a loud moment can never clip.
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 14; limiter.attack.value = .003; limiter.release.value = .12;
    out.connect(limiter).connect(context.destination);
    // The pen recording carries a low rumble that is not part of the stroke.
    penBus = context.createBiquadFilter();
    penBus.type = "highpass"; penBus.frequency.value = 220;
    penBus.connect(out);
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  await context.resume();
  const order: Name[] = ["boot", "fire", "fantasy", "pen", "flip1", "flip2", "flip3", "hum", "reactor"];
  const first = decode(order[0]);
  order.slice(1).forEach(name => { decode(name).catch(() => {}); });
  await first.catch(() => {});
}

type Options = { gain?: number; loop?: boolean; offset?: number; length?: number; rate?: number; rateTo?: [number, number]; fadeIn?: number; bus?: AudioNode };

/** Plays a decoded file. The sound is skipped, not an error, if it has not decoded yet. */
async function play(name: Name, { gain = 1, loop = false, offset = 0, length, rate = 1, rateTo, fadeIn = .02, bus }: Options = {}): Promise<Voice | null> {
  if (!context) return null;
  const buffer = await Promise.race([decode(name), new Promise<null>(done => setTimeout(done, 400))]).catch(() => null);
  if (!buffer || !context) return null;
  const now = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = buffer; source.loop = loop; source.playbackRate.value = rate;
  if (rateTo) { source.playbackRate.setValueAtTime(rateTo[0], now); source.playbackRate.linearRampToValueAtTime(rateTo[1], now + (length ?? 2)); }
  const level = context.createGain();
  level.gain.setValueAtTime(0, now);
  level.gain.linearRampToValueAtTime(gain, now + fadeIn);
  source.connect(level).connect(bus ?? out);
  source.start(now, offset, loop ? undefined : length);
  const voice: Voice = {
    stop: fade => {
      if (!context) return;
      const at = context.currentTime;
      level.gain.cancelScheduledValues(at);
      level.gain.setValueAtTime(level.gain.value, at);
      level.gain.linearRampToValueAtTime(0, at + Math.max(.02, fade));
      source.stop(at + Math.max(.02, fade) + .05);
      voices.delete(voice);
    },
  };
  source.onended = () => voices.delete(voice);
  voices.add(voice);
  return voice;
}

async function loopOn(name: Name, options: Options) {
  channels[name]?.stop(.1);
  channels[name] = (await play(name, { ...options, loop: true })) ?? undefined;
}
const fade = (name: Name, seconds: number) => { channels[name]?.stop(seconds); delete channels[name]; };

export const sound = {
  /** The little blip of a game starting. */
  blip() {
    if (!context) return;
    const now = context.currentTime;
    const tone = context.createOscillator();
    const level = context.createGain();
    tone.type = "square";
    tone.frequency.setValueAtTime(660, now); tone.frequency.setValueAtTime(990, now + .07);
    level.gain.setValueAtTime(.25, now); level.gain.exponentialRampToValueAtTime(.001, now + .22);
    tone.connect(level).connect(out);
    tone.start(now); tone.stop(now + .25);
  },
  boot: () => loopOn("boot", { gain: LEVELS.boot, fadeIn: .15 }),
  stopBoot: (seconds: number) => fade("boot", seconds),
  camp() {
    loopOn("fire", { gain: LEVELS.fire, fadeIn: .8 });
    loopOn("fantasy", { gain: LEVELS.fantasy, fadeIn: 1.6 });
  },
  stopCamp(seconds: number) { fade("fantasy", seconds); fade("fire", seconds * .7); },
  /** One pen stroke. A maru pen is thinner and higher than a G-pen. */
  pen(slice: number, seconds: number, nib: "g" | "maru") {
    const part = PEN_SLICES[slice % PEN_SLICES.length];
    const thin = nib === "maru";
    play("pen", { gain: LEVELS.pen * (thin ? .7 : 1), offset: part.at, length: Math.min(part.len, seconds + .15), rate: thin ? 1.3 : 1, fadeIn: .03, bus: penBus })
      .then(voice => voice && setTimeout(() => voice.stop(.06), Math.min(part.len, seconds + .15) * 1000 - 60));
  },
  flip(index: number) { play((["flip1", "flip2", "flip3"] as const)[index % 3], { gain: LEVELS.flip }); },
  /** The reactor: a hum that climbs in pitch and level, with a thump as it catches. */
  reactor(seconds: number) {
    if (!context) return;
    const now = context.currentTime;
    const thump = context.createOscillator();
    const level = context.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(130, now); thump.frequency.exponentialRampToValueAtTime(42, now + .5);
    level.gain.setValueAtTime(.9, now); level.gain.exponentialRampToValueAtTime(.001, now + .6);
    thump.connect(level).connect(out);
    thump.start(now); thump.stop(now + .65);
    loopOn("reactor", { gain: LEVELS.reactor, rateTo: [.6, 1.5], length: seconds, fadeIn: seconds * .8 });
    loopOn("hum", { gain: LEVELS.hum, rateTo: [.8, 1.25], length: seconds, fadeIn: seconds * .9 });
  },
  /** The bright burst as the reactor reaches full power. */
  bloom() {
    if (!context) return;
    const now = context.currentTime;
    const hiss = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const level = context.createGain();
    hiss.buffer = noise; hiss.loop = true;
    filter.type = "bandpass"; filter.Q.value = .8;
    filter.frequency.setValueAtTime(600, now); filter.frequency.exponentialRampToValueAtTime(6000, now + .5);
    level.gain.setValueAtTime(0, now); level.gain.linearRampToValueAtTime(.45, now + .08); level.gain.exponentialRampToValueAtTime(.001, now + .7);
    hiss.connect(filter).connect(level).connect(out);
    hiss.start(now); hiss.stop(now + .75);
  },
  stopReactor(seconds: number) { fade("reactor", seconds); fade("hum", seconds); },
  /** Everything fades out. Used when the opening is skipped or ends. */
  stopAll(seconds = .3) {
    voices.forEach(voice => voice.stop(seconds));
    (Object.keys(channels) as Name[]).forEach(name => delete channels[name]);
  },
};
