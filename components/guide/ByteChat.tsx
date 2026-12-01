"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ListMusic, Play, SendHorizontal, Square, X } from "lucide-react";
import ByteSprite, { Mood } from "@/components/guide/ByteSprite";
import { answerDirectly, answerIntent, CONFIDENT, needsThought, Reply } from "@/utils/answers";
import { CHAT_LIMITS, ChatAction, ChatEvent, HOBBY_TABS, SECTIONS } from "@/utils/chat";
import { loadMessages, Message, saveMessages } from "@/utils/chat-history";
import { DATA, PROJECTS } from "@/utils/constants";
import { match, startMatcher, useMatcher } from "@/utils/matcher";
import { openLibrary, setTrack, useTrack } from "@/utils/music";
import { findTrack } from "@/utils/music-search";
import { jumpTo, openTab } from "@/utils/nav";
import { TRACKS } from "@/utils/tracks";

const HELLO = "Hi, I'm Byte. Ask me anything about Shahid's work, projects or hobbies.";
const SUGGESTIONS = ["What has Shahid built?", "Which games are on the shelf?", "Play the One Piece song"];
const TAB_NAMES: Record<string, string> = { books: "Books", manga: "Manga", games: "Games", kitchen: "Kitchen", starwars: "Star Wars", mcu: "Marvel" };
const NO_ANSWER = `I don't have an answer for that one. Try projects, skills or hobbies, or email ${DATA.email}.`;
// Without Gemini, a looser match is better than nothing.
const GOOD_ENOUGH = .45;

export default function ByteChat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  /** Gemini replies left today, or 0 when Gemini cannot be used at all. */
  const [remaining, setRemaining] = useState<number | null>(null);
  const [spoken, setSpoken] = useState("");
  const nextId = useRef(0);
  const request = useRef<AbortController | null>(null);
  const turn = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setTheme } = useTheme();
  const reduced = useReducedMotion();
  const playing = useTrack();
  const matcher = useMatcher();

  // Ask the server whether Gemini can help here. This does not use the model.
  useEffect(() => {
    startMatcher();
    fetch("/api/chat").then(async response => setRemaining(response.ok ? (await response.json()).remaining : 0)).catch(() => setRemaining(0));
  }, []);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages, open]);
  useEffect(() => { if (!busy) saveMessages(messages); }, [messages, busy]);

  const patch = (id: number, change: Partial<Message>) =>
    setMessages(list => list.map(message => message.id === id ? { ...message, ...change } : message));

  /** Carries out an action and describes it. Music always waits for a tap. */
  const perform = ({ name, args }: ChatAction): Reply => {
    // On a phone the chat covers the page, so step aside to show what changed.
    const reveal = () => { if (matchMedia("(max-width: 760px)").matches) onClose(); };
    const go = (id: string) => { if (!jumpTo(id)) router.push("/#" + id); reveal(); };

    if (name === "play_music") {
      const key = findTrack(args.query ?? "");
      return key
        ? { text: `Found it: ${TRACKS[key].title} by ${TRACKS[key].artist}. Tap to play.`, song: key }
        : { text: "I couldn't find that one. Have a look through the track list.", song: "" };
    }
    if (name === "stop_music") { setTrack(null); return { text: "Stopping the music." }; }
    if (name === "open_hobby" && HOBBY_TABS.some(tab => tab === args.tab)) {
      openTab(args.tab as (typeof HOBBY_TABS)[number]);
      go("offclock");
      return { text: `Opening the ${TAB_NAMES[args.tab]} tab.` };
    }
    if (name === "go_to" && SECTIONS.some(section => section === args.section)) {
      if (args.section === "resume") { router.push("/resume"); return { text: "Opening the resume." }; }
      go(args.section);
      return { text: "Taking you there." };
    }
    const project = PROJECTS.find(item => item.id === args.id);
    if (name === "open_project" && project) {
      router.push("/work/" + project.id);
      reveal();
      return { text: `Opening ${project.title}.` };
    }
    if (name === "set_theme" && (args.mode === "light" || args.mode === "dark")) {
      setTheme(args.mode);
      return { text: `Switched to the ${args.mode} theme.` };
    }
    return { text: "I can't do that one, sorry." };
  };

  /** Streams an answer from Gemini into the message. Returns why it failed, if it did. */
  const askGemini = async (history: { role: string; text: string }[], answer: number, signal: AbortSignal): Promise<{ reply: string; failed?: undefined } | { failed: string }> => {
    try {
      const response = await fetch("/api/chat", { method: "POST", signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history }) });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        if (typeof data.remaining === "number") setRemaining(data.remaining);
        return { failed: data.message ?? "Something went wrong. Please try again." };
      }
      const left = response.headers.get("x-chat-remaining");
      if (left !== null) setRemaining(Number(left));
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "", reply = "", done = false;
      const results: Reply[] = [];
      while (!done) {
        const part = await reader.read();
        done = part.done;
        buffer += part.value ?? "";
        const lines = buffer.split("\n");
        buffer = done ? "" : lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const event = JSON.parse(line) as ChatEvent;
          if ("action" in event) results.push(perform(event.action));
          else { reply += event.text; patch(answer, { text: reply, ai: true }); }
        }
      }
      const music = results.find(result => result.song !== undefined);
      // The model's own sentence wins, except for music, where the button must match the words.
      reply = music?.text ?? (reply || results.map(result => result.text).join(" "));
      patch(answer, { text: reply, song: music?.song, ai: true });
      return { reply };
    } catch {
      return { failed: "The connection dropped. Please try again." };
    }
  };

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, CHAT_LIMITS.input);
    if (!text || busy) return;
    setDraft("");
    setBusy(true);
    const current = ++turn.current;
    const base = Math.max(nextId.current, ...messages.map(message => message.id));
    const question = base + 1, answer = base + 2;
    nextId.current = answer;
    setMessages(list => [...list, { id: question, role: "user", text }, { id: answer, role: "model", text: "" }]);
    /** True once the chat has been cleared while we were waiting. */
    const stale = () => turn.current !== current;
    const finish = (reply: Reply, extra: Partial<Message> = {}) => {
      if (stale()) return;
      reply.actions?.forEach(perform);
      patch(answer, { text: reply.text, song: reply.song, offer: reply.offer, ...extra });
      setSpoken(reply.text);
      setBusy(false);
    };

    // 1. Commands and named things. 2. A prepared answer close in meaning. 3. Gemini.
    const direct = answerDirectly(text);
    // A short pause lets the thinking animation show.
    const pause = new Promise(done => setTimeout(done, 350));
    if (direct) { await pause; return finish(direct); }
    const [closest] = await Promise.all([match(text), pause]);
    if (stale()) return;
    if (closest && closest.score >= CONFIDENT && !needsThought(text)) return finish(answerIntent(closest.intent)!);

    const nearby = closest && closest.score >= GOOD_ENOUGH ? answerIntent(closest.intent) : null;
    if (remaining === 0) return finish(nearby ?? { text: NO_ANSWER });
    const history = [...messages.filter(message => !message.private && message.text), { role: "user" as const, text }]
      .slice(-CHAT_LIMITS.history - 1).map(({ role, text }) => ({ role, text }));
    const controller = new AbortController();
    request.current = controller;
    const result = await askGemini(history, answer, controller.signal);
    if (stale()) return;
    if (result.failed === undefined) { setSpoken(result.reply); setBusy(false); return; }
    // A question without an answer is left out of the next request.
    patch(question, { private: true });
    finish(nearby ?? { text: result.failed }, { private: true, ai: false });
  };

  const clear = () => {
    turn.current += 1;
    request.current?.abort();
    setMessages([]); setBusy(false); setSpoken("");
    input.current?.focus({ preventScroll: true });
  };

  const waiting = busy && !messages.at(-1)?.text;
  const mood: Mood = waiting ? "thinking" : busy ? "talking" : playing ? "music" : matcher.stage === "loading" ? "loading" : "idle";
  const status = matcher.stage === "loading" ? `Getting ready, ${Math.round(matcher.share * 100)}%` : matcher.stage === "ready" ? "Instant answers" : "Guide bot";

  if (!open) return null;
  return <motion.section className="byte-panel" role="dialog" aria-label="Chat with Byte" data-lenis-prevent
    initial={reduced ? false : { opacity: 0, y: 40, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
    <header className="byte-head">
      <ByteSprite mood={mood} size={44} share={matcher.share} />
      <p><strong>Byte</strong><span>{status}{remaining ? ` · ${remaining} AI ${remaining === 1 ? "reply" : "replies"} left` : ""}</span></p>
      {messages.length > 0 && <button type="button" className="byte-end" onClick={clear}>Clear chat</button>}
      <button type="button" className="byte-close" onClick={onClose} aria-label="Close the chat" title="Close"><X size={18} /></button>
    </header>

    <div className="byte-log" ref={log} tabIndex={0} aria-label="Conversation">
      <p className="byte-bubble is-model">{HELLO}</p>
      {messages.map(message => <div key={message.id} className={"byte-bubble is-" + message.role}>
        {message.text ? <p>{message.text}</p> : <p className="byte-typing"><span className="sr-only">Byte is thinking</span><i /><i /><i /></p>}
        {message.song ? <button type="button" className="byte-action" data-sfx onClick={() => setTrack(playing === message.song ? null : message.song!)}>
          {playing === message.song ? <><Square size={13} aria-hidden="true" />Stop</> : <><Play size={14} aria-hidden="true" />{`Play ${TRACKS[message.song].title}`}</>}
        </button> : message.song === "" && <button type="button" className="byte-action" data-sfx onClick={() => openLibrary()}><ListMusic size={14} aria-hidden="true" />Open the track list</button>}
        {message.offer && <button type="button" className="byte-action" data-sfx onClick={() => perform(message.offer!.action)}>{message.offer.label}<ArrowRight size={14} aria-hidden="true" /></button>}
        {message.ai && <small className="byte-source">Answered by Gemini</small>}
      </div>)}
      {!messages.length && <div className="byte-suggestions">{SUGGESTIONS.map(item => <button key={item} type="button" className="chip" onClick={() => send(item)}>{item}</button>)}</div>}
    </div>
    <form className="byte-form" onSubmit={event => { event.preventDefault(); send(draft); }}>
      <label className="sr-only" htmlFor="byte-input">Your question</label>
      <input id="byte-input" ref={input} value={draft} onChange={event => setDraft(event.target.value)} maxLength={CHAT_LIMITS.input} autoComplete="off" placeholder="Ask about Shahid" />
      <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" title="Send"><SendHorizontal size={18} /></button>
    </form>
    <p className="byte-foot">{remaining === 0
      ? "Answers come from your device. This chat is saved in your browser for a week."
      : <>Quick answers stay on your device. Harder questions, with your last few messages, go to <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Google&apos;s Gemini</a>, which may keep and review them, so type nothing private.</>}
      {draft.length > CHAT_LIMITS.input - 40 && ` ${CHAT_LIMITS.input - draft.length} characters left.`}</p>
    <p className="sr-only" aria-live="polite">{spoken}</p>
  </motion.section>;
}
