"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, useReducedMotion } from "framer-motion";
import { ListMusic, Play, SendHorizontal, Square, X } from "lucide-react";
import ByteSprite, { Mood } from "@/components/guide/ByteSprite";
import { CHAT_LIMITS, ChatAction, ChatEvent, ChatMessage, HOBBY_TABS, SECTIONS } from "@/utils/chat";
import { DATA, PROJECTS } from "@/utils/constants";
import { openLibrary, setTrack, useTrack } from "@/utils/music";
import { findTrack } from "@/utils/music-search";
import { jumpTo, openTab } from "@/utils/nav";
import { TRACKS } from "@/utils/tracks";

type Message = ChatMessage & {
  id: number;
  /** A song to offer, or "" to offer the track list. */
  song?: string;
  /** Shown to the visitor but never sent to the model. */
  local?: boolean;
};

const CONSENT_KEY = "shahid-byte-consent";
const HELLO = "Hi, I'm Byte. Ask me about Shahid's work, projects or hobbies.";
const SUGGESTIONS = ["What has Shahid built?", "Which games are on the shelf?", "Play the One Piece song"];
const TAB_NAMES: Record<string, string> = { books: "Books", manga: "Manga", games: "Games", kitchen: "Kitchen", starwars: "Star Wars", mcu: "Marvel" };

const agreed = () => { try { return sessionStorage.getItem(CONSENT_KEY) === "yes"; } catch { return false; } };
const remember = (yes: boolean) => {
  try { if (yes) sessionStorage.setItem(CONSENT_KEY, "yes"); else sessionStorage.removeItem(CONSENT_KEY); } catch { /* Asking again is fine. */ }
};

export default function ByteChat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [consent, setConsent] = useState(agreed);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [blocked, setBlocked] = useState("");
  const [spoken, setSpoken] = useState("");
  const nextId = useRef(1);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setTheme } = useTheme();
  const reduced = useReducedMotion();
  const playing = useTrack();

  // Ask the server whether chat can run here. This does not use the model.
  useEffect(() => {
    fetch("/api/chat").then(async response => {
      const data = await response.json();
      if (response.ok) setRemaining(data.remaining);
      else setBlocked(data.message);
    }).catch(() => setBlocked("Byte can't be reached right now."));
  }, []);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { if (open && consent) input.current?.focus({ preventScroll: true }); }, [open, consent]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages, open]);

  const add = (message: Omit<Message, "id">) => {
    const id = nextId.current++;
    setMessages(list => [...list, { ...message, id }]);
    return id;
  };
  const patch = (id: number, change: (message: Message) => Partial<Message>) =>
    setMessages(list => list.map(message => message.id === id ? { ...message, ...change(message) } : message));

  /** Carries out what Byte asked for and describes it. Music always waits for a tap. */
  const perform = ({ name, args }: ChatAction): { text: string; song?: string } => {
    // On a phone the chat covers the page, so step aside to show what changed.
    const reveal = () => { if (matchMedia("(max-width: 760px)").matches) onClose(); };
    const go = (id: string) => { if (!jumpTo(id)) router.push("/#" + id); reveal(); };

    if (name === "play_music") {
      const key = findTrack(args.query ?? "");
      return key
        ? { text: `Found it: ${TRACKS[key].title} by ${TRACKS[key].artist}. Tap to play.`, song: key }
        : { text: "I couldn't find that one. Have a look through the track list.", song: "" };
    }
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

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, CHAT_LIMITS.input);
    if (!text || busy) return;
    setDraft("");

    // "Play something" needs no model, so it costs no tokens and no messages.
    const song = /^(please\s+)?play\s/i.test(text) ? findTrack(text) : null;
    if (song) {
      add({ role: "user", text, local: true });
      const reply = `Found it: ${TRACKS[song].title} by ${TRACKS[song].artist}. Tap to play. (That one was free.)`;
      add({ role: "model", text: reply, song, local: true });
      setSpoken(reply);
      return;
    }
    if (remaining === 0) return;

    const history = [...messages.filter(message => !message.local && message.text), { role: "user" as const, text }]
      .slice(-CHAT_LIMITS.history - 1).map(({ role, text }) => ({ role, text }));
    const question = add({ role: "user", text });
    const answer = add({ role: "model", text: "" });
    const fail = (reason: string) => {
      // A question without an answer is left out of the next request.
      patch(question, () => ({ local: true }));
      patch(answer, () => ({ text: reason, local: true }));
      setSpoken(reason);
    };

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    let reply = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST", signal: controller.signal,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ consent: true, messages: history }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        if (typeof data.remaining === "number") setRemaining(data.remaining);
        fail(data.message ?? "Something went wrong. Please try again.");
        return;
      }
      const left = response.headers.get("x-chat-remaining");
      if (left !== null) setRemaining(Number(left));
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let done = false;
      const results: { text: string; song?: string }[] = [];
      while (!done) {
        const part = await reader.read();
        done = part.done;
        buffer += part.value ?? "";
        const lines = buffer.split("\n");
        buffer = done ? "" : lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const event = JSON.parse(line) as ChatEvent;
          if ("action" in event) results.push(perform(event.action));
          else { reply += event.text; patch(answer, () => ({ text: reply })); }
        }
      }
      if (results.length) {
        const music = results.find(result => result.song !== undefined);
        // The model's own sentence wins, except for music, where the button must match the words.
        reply = music?.text ?? (reply || results.map(result => result.text).join(" "));
        patch(answer, () => ({ text: reply, song: music?.song }));
      }
      setSpoken(reply);
    } catch {
      if (!controller.signal.aborted) fail("The connection dropped. Please try again.");
    } finally {
      if (request.current === controller) { request.current = null; setBusy(false); }
    }
  };

  const end = () => {
    request.current?.abort();
    request.current = null;
    remember(false);
    setConsent(false); setMessages([]); setBusy(false); setSpoken("");
    onClose();
  };

  const waiting = busy && !messages.at(-1)?.text;
  const mood: Mood = waiting ? "thinking" : busy ? "talking" : blocked || remaining === 0 ? "tired" : playing ? "music" : "idle";

  if (!open) return null;
  return <motion.section className="byte-panel" role="dialog" aria-label="Chat with Byte" data-lenis-prevent
    initial={reduced ? false : { opacity: 0, y: 40, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
    <header className="byte-head">
      <ByteSprite mood={mood} size={44} />
      <p><strong>Byte</strong><span>{blocked ? "Offline" : consent && remaining !== null ? `${remaining} of ${CHAT_LIMITS.daily} messages left today` : "Guide bot"}</span></p>
      {consent && <button type="button" className="byte-end" onClick={end}>End chat</button>}
      <button type="button" className="byte-close" onClick={onClose} aria-label="Close the chat" title="Close"><X size={18} /></button>
    </header>

    {blocked ? <div className="byte-notice">
      <p>{blocked}</p>
      <p>You can still reach Shahid at <a href={"mailto:" + DATA.email}>{DATA.email}</a>.</p>
    </div> : !consent ? <div className="byte-notice">
      <h3>Before we chat</h3>
      <p>Byte is a small AI guide to this portfolio. May it send what you type to Google&apos;s Gemini to answer you?</p>
      <ul>
        <li>This uses Gemini&apos;s free service. Google may keep your messages, use them to improve its products and have people read them.</li>
        <li>Don&apos;t type anything personal or private.</li>
        <li>You get {CHAT_LIMITS.daily} messages a day.</li>
        <li>You need to be 18 or older.</li>
      </ul>
      <p><a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Read Google&apos;s terms</a></p>
      <button type="button" className="button button-hot" data-sfx onClick={() => { remember(true); setConsent(true); }}>I&apos;m 18 or older, start chatting</button>
      <button type="button" className="byte-decline" onClick={onClose}>Not now</button>
    </div> : <>
      <div className="byte-log" ref={log} tabIndex={0} aria-label="Conversation">
        <p className="byte-bubble is-model">{HELLO}</p>
        {messages.map(message => <div key={message.id} className={"byte-bubble is-" + message.role}>
          {message.text ? <p>{message.text}</p> : <p className="byte-typing"><span className="sr-only">Byte is thinking</span><i /><i /><i /></p>}
          {message.song ? <button type="button" className="byte-action" data-sfx onClick={() => setTrack(playing === message.song ? null : message.song!)}>
            {playing === message.song ? <><Square size={13} aria-hidden="true" />Stop</> : <><Play size={14} aria-hidden="true" />{`Play ${TRACKS[message.song].title}`}</>}
          </button> : message.song === "" && <button type="button" className="byte-action" data-sfx onClick={() => openLibrary()}><ListMusic size={14} aria-hidden="true" />Open the track list</button>}
        </div>)}
        {!messages.length && <div className="byte-suggestions">{SUGGESTIONS.map(item => <button key={item} type="button" className="chip" onClick={() => send(item)}>{item}</button>)}</div>}
        {remaining === 0 && <p className="byte-bubble is-model">That&apos;s all for today. Email Shahid at <a href={"mailto:" + DATA.email}>{DATA.email}</a>.</p>}
      </div>
      <form className="byte-form" onSubmit={event => { event.preventDefault(); send(draft); }}>
        <label className="sr-only" htmlFor="byte-input">Your question</label>
        <input id="byte-input" ref={input} value={draft} onChange={event => setDraft(event.target.value)} maxLength={CHAT_LIMITS.input} autoComplete="off"
          placeholder={remaining === 0 ? "Come back tomorrow" : "Ask about Shahid"} />
        <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" title="Send"><SendHorizontal size={18} /></button>
      </form>
      <p className="byte-foot">AI answers can be wrong.{draft.length > CHAT_LIMITS.input - 40 && ` ${CHAT_LIMITS.input - draft.length} characters left.`}</p>
    </>}
    <p className="sr-only" aria-live="polite">{spoken}</p>
  </motion.section>;
}
