// Shared by the chat route and the chat window, so both agree on limits and actions.

export const CHAT_LIMITS = {
  /** Messages one visitor may send per day. */
  daily: 10,
  /** Longest question, in characters. */
  input: 240,
  /** Earlier messages sent along with a new one. Fewer means fewer tokens. */
  history: 6,
};

export const HOBBY_TABS = ["books", "manga", "games", "kitchen", "starwars", "mcu"] as const;
export const SECTIONS = ["about", "skills", "projects", "offclock", "experience", "contact", "resume"] as const;

export type ChatMessage = { role: "user" | "model"; text: string };

export type ChatAction = { name: string; args: Record<string, string> };

/** One line of the reply stream. */
export type ChatEvent = { text: string } | { action: ChatAction };
