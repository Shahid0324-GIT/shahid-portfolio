export const ACHIEVEMENTS = {
  save: { title: "Progress saved", text: "You rested at the campfire." },
  profile: { title: "Know thy builder", text: "Opened the character sheet." },
  comic: { title: "Page turner", text: "Read the boss fight to the end." },
  quests: { title: "Quest log", text: "Found the main quests." },
  manga: { title: "One more chapter", text: "Opened a manga from the stack." },
  shelf: { title: "Lore hunter", text: "Pulled a book off the shelf." },
  library: { title: "Collector", text: "Inspected a game from the library." },
  cook: { title: "Head chef", text: "Cooked something in the pot." },
  starwars: { title: "Galaxy traveller", text: "Opened the Star Wars shelf." },
  mcu: { title: "Roll call", text: "Opened the Marvel shelf." },
  coop: { title: "Player two spotted", text: "Reached the co-op screen." },
  konami: { title: "Old habits", text: "The cheat code still works." },
} as const;

export type AchievementId = keyof typeof ACHIEVEMENTS;

export const ACHIEVEMENT_EVENT = "shahid:achievement";

export function unlock(id: AchievementId) {
  window.dispatchEvent(new CustomEvent<AchievementId>(ACHIEVEMENT_EVENT, { detail: id }));
}
