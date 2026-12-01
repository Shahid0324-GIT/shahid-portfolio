"use client";

import { useSyncExternalStore } from "react";
import type { FromWorker, ToWorker } from "@/utils/matcher.worker";

/** "waiting" until the download starts; "off" if this browser could not run it. */
export type MatcherState = { stage: "waiting" | "loading" | "ready" | "off"; share: number };

const WAITING: MatcherState = { stage: "waiting", share: 0 };
let state = WAITING;
let worker: Worker | null = null;
let intents: string[] = [];
let simplify = (text: string) => text;
let nextId = 0;
const waiting = new Map<number, (answer: { intent: string; score: number } | null) => void>();
const listeners = new Set<() => void>();

function set(next: MatcherState) {
  state = next;
  listeners.forEach(listener => listener());
}

function stop() {
  worker?.terminate();
  worker = null;
  waiting.forEach(done => done(null));
  waiting.clear();
  set({ stage: "off", share: 0 });
}

/** Starts the one-time download. Safe to call more than once. */
export async function startMatcher() {
  if (state.stage !== "waiting") return;
  set({ stage: "loading", share: 0 });
  try {
    const { EXAMPLES, gist } = await import("@/utils/answers");
    simplify = gist;
    intents = EXAMPLES.map(example => example.intent);
    worker = new Worker(new URL("./matcher.worker.ts", import.meta.url), { type: "module" });
    worker.onerror = stop;
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data.type === "progress") set({ stage: "loading", share: data.share });
      else if (data.type === "ready") set({ stage: "ready", share: 1 });
      else if (data.type === "failed") { console.warn("Byte's matcher is unavailable:", data.reason); stop(); }
      else {
        waiting.get(data.id)?.(data.index < 0 ? null : { intent: intents[data.index], score: data.score });
        waiting.delete(data.id);
      }
    };
    worker.postMessage({ type: "load", origin: location.origin, examples: EXAMPLES.map(example => gist(example.text)) } satisfies ToWorker);
  } catch {
    stop();
  }
}

/** The closest prepared question, or null while the model is not ready. */
export function match(text: string) {
  if (state.stage !== "ready" || !worker) return Promise.resolve(null);
  const id = ++nextId;
  return new Promise<{ intent: string; score: number } | null>(done => {
    const timer = setTimeout(() => { waiting.delete(id); done(null); }, 5000);
    waiting.set(id, answer => { clearTimeout(timer); done(answer); });
    worker!.postMessage({ type: "match", id, text: simplify(text) } satisfies ToWorker);
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export const useMatcher = () => useSyncExternalStore(subscribe, () => state, () => WAITING);
