import type { ChatMessage } from "@/utils/chat";
import type { Reply } from "@/utils/answers";
import { TRACKS } from "@/utils/tracks";

export type Message = ChatMessage & Pick<Reply, "song" | "offer"> & {
  id: number;
  /** Answered by Gemini rather than on this device. */
  ai?: boolean;
  /** Left out of anything sent to Gemini: failed turns and earlier visits. */
  private?: boolean;
};

// The conversation stays in this browser for a week after the last message.
const KEY = "shahid-byte-chat";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const KEPT = 40;

export function loadMessages(): Message[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { at: number; messages: Message[] } | null;
    if (!saved || Date.now() - saved.at > WEEK) { localStorage.removeItem(KEY); return []; }
    return saved.messages
      .filter(message => (message.role === "user" || message.role === "model") && typeof message.text === "string")
      // A song may have left the track list since it was saved.
      .map((message, id) => ({ ...message, id: id + 1, private: true, song: message.song && !TRACKS[message.song] ? undefined : message.song }));
  } catch { return []; }
}

export function saveMessages(messages: Message[]) {
  try {
    const finished = messages.filter(message => message.text).slice(-KEPT);
    if (finished.length) localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), messages: finished }));
    else localStorage.removeItem(KEY);
  } catch { /* Without storage the chat simply lasts for this visit. */ }
}
