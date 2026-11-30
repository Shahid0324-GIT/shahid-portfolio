import { TRACKS } from "@/utils/tracks";
import { nameOf, shelfOf } from "@/utils/library";

/** Lower case, no accents or punctuation, so "Marvel's Spider-Man" matches "spider man". */
export const clean = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ'’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

// Words people type around a name.
const FILLER = new Set("a an the of from by to play song songs theme themes music track tracks soundtrack ost opening ending anime movie film show series game manga please some me can you".split(" "));

// Extra words each shelf answers to.
const ALIASES: Record<string, string> = { game: "", manga: "", books: "books", starwars: "star wars", mcu: "marvel mcu" };

const has = (words: string[], word: string) => words.some(other => other === word || (word.length >= 4 && other.startsWith(word)));

/** The best track for a free-text request, or null when nothing matches every word. */
export function findTrack(query: string): string | null {
  const wanted = clean(query).split(" ").filter(word => word && !FILLER.has(word));
  if (!wanted.length) return null;
  let best: string | null = null;
  let bestScore = 0;
  for (const [key, track] of Object.entries(TRACKS)) {
    const shelf = shelfOf(key);
    const name = clean(nameOf(key)).split(" ");
    const title = clean(track.title).split(" ");
    const other = clean(`${track.artist} ${ALIASES[shelf] ?? ""}`).split(" ");
    if (!wanted.every(word => has(name, word) || has(title, word) || has(other, word))) continue;
    const inName = wanted.filter(word => has(name, word)).length;
    // Prefer a name with nothing left over ("Iron Man" over "Iron Man 2"), then a headline track.
    // Words already explained by the name do not count again, so "harry potter" gets the headline song.
    const score = 1 + inName * 10 + wanted.filter(word => has(title, word) && !has(name, word)).length * 6
      + (inName === name.length ? 25 : 0) - (key.includes("#") ? 2 : 0) + (track.youtube ? 1 : 0);
    if (score > bestScore) { best = key; bestScore = score; }
  }
  return best;
}
