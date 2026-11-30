import { TRACKS } from "@/utils/tracks";

// Track keys look like "mcu:Iron Man" for a title's headline song and
// "mcu:Iron Man#2" for the others on its playlist.

export const SHELVES = [
  { id: "game", label: "Games" },
  { id: "manga", label: "Manga" },
  { id: "books", label: "Books" },
  { id: "starwars", label: "Star Wars" },
  { id: "mcu", label: "Marvel" },
] as const;
export type Shelf = (typeof SHELVES)[number]["id"];

/** The title a track belongs to, which is also the key of its headline song. */
export const groupOf = (key: string) => key.replace(/#\d+$/, "");
export const shelfOf = (key: string) => key.slice(0, key.indexOf(":")) as Shelf;
export const nameOf = (key: string) => groupOf(key).slice(key.indexOf(":") + 1);

export type Group = { key: string; shelf: Shelf; name: string; tracks: string[] };

export const GROUPS: Group[] = [];
for (const key of Object.keys(TRACKS)) {
  const last = GROUPS.at(-1);
  if (last?.key === groupOf(key)) last.tracks.push(key);
  else GROUPS.push({ key: groupOf(key), shelf: shelfOf(key), name: nameOf(key), tracks: [key] });
}

/** The track before or after this one on the same shelf, going round at the ends. */
export function neighbour(key: string, step: 1 | -1) {
  const queue = GROUPS.filter(group => group.shelf === shelfOf(key)).flatMap(group => group.tracks);
  return queue[(queue.indexOf(key) + step + queue.length) % queue.length];
}
