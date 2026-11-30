import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { CHAT_LIMITS, ChatEvent, ChatMessage } from "@/utils/chat";
import { SYSTEM_PROMPT, TOOLS } from "@/utils/chat-prompt";

export const runtime = "nodejs";
export const maxDuration = 30;

// Tried in order. The newest Flash model is often busy on the free tier.
const MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
const COOKIE = "shahid_chat";
// A shared network (an office, a campus) gets more room than one browser.
const ADDRESS_DAILY = CHAT_LIMITS.daily * 3;
const PER_MINUTE = 4;
const SITE_DAILY = 150;
const MAX_REPLY_HISTORY = 400;

// The terms of the free Gemini tier do not allow serving these countries.
const BLOCKED = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(" "));

// These counters live in memory, so a restart or a second server starts them again.
// Google's own free-tier quota is the hard limit behind them.
let day = "";
let siteCount = 0;
const addresses = new Map<string, { count: number; recent: number[] }>();
const resting = new Map<string, number>();

function today() {
  const now = new Date().toISOString().slice(0, 10);
  if (now !== day) { day = now; siteCount = 0; addresses.clear(); }
  return now;
}

const sign = (value: string, secret: string) => createHmac("sha256", "chat-cookie:" + secret).update(value).digest("base64url");

/** Messages this browser has already sent today, from its signed cookie. */
function cookieCount(request: NextRequest, secret: string) {
  const [date, count, signature] = request.cookies.get(COOKIE)?.value.split(".") ?? [];
  if (date !== today() || !signature) return 0;
  const expected = Buffer.from(sign(`${date}.${count}`, secret));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given) ? Number(count) : 0;
}

const cookie = (count: number, secret: string) => {
  const value = `${today()}.${count}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${value}.${sign(value, secret)}; Path=/api/chat; Max-Age=86400; HttpOnly; SameSite=Strict${secure}`;
};

function visitor(request: NextRequest) {
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const id = createHash("sha256").update(address).digest("base64url");
  let entry = addresses.get(id);
  if (!entry) { entry = { count: 0, recent: [] }; addresses.set(id, entry); }
  return entry;
}

const remainingFor = (used: number, addressUsed: number) =>
  Math.max(0, Math.min(CHAT_LIMITS.daily - used, ADDRESS_DAILY - addressUsed, SITE_DAILY - siteCount));

const refuse = (status: number, message: string, remaining?: number) =>
  Response.json({ message, remaining }, { status, headers: { "cache-control": "no-store" } });

function unavailable(request: NextRequest) {
  if (!process.env.GOOGLE_GEMINI_KEY) return "Byte is not set up yet.";
  if (BLOCKED.has(request.headers.get("x-vercel-ip-country") ?? "")) return "Byte is not available in your region.";
  return null;
}

/** Tells the chat window whether it can start, without calling the model. */
export function GET(request: NextRequest) {
  const reason = unavailable(request);
  if (reason) return refuse(503, reason);
  today();
  const used = cookieCount(request, process.env.GOOGLE_GEMINI_KEY!);
  return Response.json({ remaining: remainingFor(used, visitor(request).count) }, { headers: { "cache-control": "no-store" } });
}

/** Keeps only well-formed, short, recent messages. */
function readMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || !input.length) return null;
  const messages: ChatMessage[] = [];
  for (const item of input.slice(-CHAT_LIMITS.history - 1)) {
    const { role, text } = (item ?? {}) as Partial<ChatMessage>;
    if ((role !== "user" && role !== "model") || typeof text !== "string" || !text.trim()) return null;
    if (role === "user" && text.length > CHAT_LIMITS.input) return null;
    messages.push({ role, text: text.trim().slice(0, role === "user" ? CHAT_LIMITS.input : MAX_REPLY_HISTORY) });
  }
  // A conversation starts and ends with the visitor.
  while (messages.length && messages[0].role !== "user") messages.shift();
  return messages.at(-1)?.role === "user" ? messages : null;
}

async function ask(messages: ChatMessage[], key: string, signal: AbortSignal) {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: messages.map(message => ({ role: message.role, parts: [{ text: message.text }] })),
    tools: TOOLS,
    safetySettings: ["HARASSMENT", "HATE_SPEECH", "SEXUALLY_EXPLICIT", "DANGEROUS_CONTENT"]
      .map(name => ({ category: "HARM_CATEGORY_" + name, threshold: "BLOCK_LOW_AND_ABOVE" })),
    // The output limit includes the model's thinking.
    generationConfig: { maxOutputTokens: 700, thinkingConfig: { thinkingLevel: "low" } },
  });
  const ready = MODELS.filter(model => (resting.get(model) ?? 0) < Date.now());
  const order = ready.length ? ready : MODELS;
  for (const model of order) {
    const wait = new AbortController();
    // Move on quickly while there is another model to try.
    const timer = setTimeout(() => wait.abort(), model === order.at(-1) ? 15_000 : 5_000);
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: "POST", body, cache: "no-store",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.any([signal, wait.signal]),
      });
      if (response.ok && response.body) return response.body;
      console.warn(`chat: ${model} answered ${response.status}`);
    } catch {
      if (signal.aborted) return null;
      console.warn(`chat: ${model} did not answer in time`);
    } finally {
      clearTimeout(timer);
    }
    // Skip a failing model for five minutes instead of waiting on it every time.
    resting.set(model, Date.now() + 5 * 60_000);
  }
  return null;
}

type Part = { text?: string; thought?: boolean; functionCall?: { name?: string; args?: Record<string, string> } };
type Chunk = {
  candidates?: { content?: { parts?: Part[] }; finishReason?: string }[];
  usageMetadata?: { promptTokenCount?: number; totalTokenCount?: number };
  modelVersion?: string;
};

/** Turns Gemini's event stream into one JSON object per line. */
function relay(source: ReadableStream<Uint8Array>) {
  const reader = source.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      let buffer = "", said = false, finish = "", usage = "";
      const take = (line: string) => {
        if (!line.startsWith("data:")) return;
        const chunk = JSON.parse(line.slice(5)) as Chunk;
        const tokens = chunk.usageMetadata;
        if (tokens?.totalTokenCount) usage = `${chunk.modelVersion}: ${tokens.promptTokenCount} tokens in, ${tokens.totalTokenCount} in all`;
        const candidate = chunk.candidates?.[0];
        finish = candidate?.finishReason ?? finish;
        for (const part of candidate?.content?.parts ?? []) {
          if (part.functionCall?.name) { said = true; send({ action: { name: part.functionCall.name, args: part.functionCall.args ?? {} } }); }
          else if (part.text && !part.thought) { said = true; send({ text: part.text }); }
        }
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          buffer += decoder.decode(value, { stream: !done });
          const lines = buffer.split(/\r?\n/);
          buffer = done ? "" : lines.pop() ?? "";
          lines.forEach(take);
          if (done) break;
        }
        if (!said) send({ text: "I can't answer that one. Ask me about Shahid's work or hobbies." });
        else if (finish === "MAX_TOKENS") send({ text: "…" });
      } catch {
        send({ text: said ? "…" : "My signal dropped. Please try again." });
      }
      // Token counts only, never what was said.
      if (usage) console.info("chat: " + usage);
      controller.close();
    },
    cancel() { void reader.cancel(); },
  });
}

export async function POST(request: NextRequest) {
  const reason = unavailable(request);
  if (reason) return refuse(503, reason);
  // Only this site's own pages may use the chat from a browser.
  const origin = request.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== request.headers.get("host")) return refuse(403, "Chat only works on this site.");
  if (Number(request.headers.get("content-length") ?? 0) > 8000) return refuse(413, "That message is too long.");

  const payload = await request.json().catch(() => null) as { messages?: unknown; consent?: boolean } | null;
  if (payload?.consent !== true) return refuse(403, "Please accept the chat notice first.");
  const messages = readMessages(payload.messages);
  if (!messages) return refuse(400, `Send a question of up to ${CHAT_LIMITS.input} characters.`);

  const key = process.env.GOOGLE_GEMINI_KEY!;
  today();
  const used = cookieCount(request, key);
  const address = visitor(request);
  const now = Date.now();
  address.recent = address.recent.filter(time => now - time < 60_000);
  if (!remainingFor(used, address.count)) {
    return refuse(429, siteCount >= SITE_DAILY ? "Byte has used up today's energy. Come back tomorrow." : "That was your last message for today. Come back tomorrow, or email Shahid.", 0);
  }
  if (address.recent.length >= PER_MINUTE) return refuse(429, "Slow down a little and try again in a minute.");

  // Count before calling, so parallel requests cannot slip past the limit.
  address.recent.push(now);
  address.count += 1;
  siteCount += 1;
  const stream = await ask(messages, key, request.signal);
  if (!stream) {
    address.count -= 1;
    siteCount -= 1;
    return refuse(503, "Byte is resting. Please try again in a minute.");
  }
  return new Response(relay(stream), {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "set-cookie": cookie(used + 1, key),
      "x-chat-remaining": String(remainingFor(used + 1, address.count)),
    },
  });
}
