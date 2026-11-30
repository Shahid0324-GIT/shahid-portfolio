// Personal content for the "off the clock" parts of the portfolio.
// Cover images are copyrighted by their publishers. They are loaded from the
// services listed in public/projects/SOURCES.md and are not stored in this repo.

export type Game = {
  title: string;
  /** Which entry in the series the cover shows. */
  edition: string;
  cover: string;
  /** Square app icons are shown framed instead of filling the card. */
  square?: boolean;
  /** Optional: add your own one-line memory here and it appears when selected. */
  note?: string;
};

const steam = (id: number) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900_2x.jpg`;
const appStore = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/512x512bb.jpg`;

export const GAMES: Game[] = [
  { title: "Elden Ring", edition: "Elden Ring", cover: steam(1245620) },
  { title: "Dark Souls", edition: "Dark Souls III", cover: steam(374320) },
  { title: "Prince of Persia", edition: "The Lost Crown", cover: steam(2751000) },
  { title: "Assassin's Creed", edition: "Mirage", cover: steam(3035570) },
  { title: "Marvel's Spider-Man", edition: "Remastered", cover: steam(1817070) },
  { title: "Batman", edition: "Arkham Knight", cover: steam(208650) },
  { title: "Tomb Raider", edition: "Tomb Raider (2013)", cover: steam(203160) },
  { title: "Uncharted", edition: "Legacy of Thieves Collection", cover: steam(1659420) },
  { title: "Ghost of Tsushima", edition: "Director's Cut", cover: steam(2215430) },
  { title: "God of War", edition: "God of War (2018)", cover: steam(1593500) },
  { title: "Genshin Impact", edition: "Genshin Impact", square: true, cover: appStore("Purple211/v4/15/9e/b1/159eb1a7-fc58-2b43-b330-c5e619a77e2d/AppIcon-0-0-1x_U007epad-0-1-85-220.png") },
  { title: "Honkai: Star Rail", edition: "Honkai: Star Rail", square: true, cover: appStore("Purple211/v4/b9/19/0a/b9190ac1-9dfc-6d88-5ac4-96dd4e6d6ff4/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png") },
];

export type Manga = { title: string; native: string; author: string; cover: string };

const anilist = (file: string) => `https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/${file}`;

export const MANGA: Manga[] = [
  { title: "One Piece", native: "ONE PIECE", author: "Eiichiro Oda", cover: anilist("bx30013-BeslEMqiPhlk.jpg") },
  { title: "Naruto", native: "NARUTO -ナルト-", author: "Masashi Kishimoto", cover: anilist("nx30011-9yUF1dXWgDOx.jpg") },
  { title: "Bleach", native: "BLEACH", author: "Tite Kubo", cover: anilist("bx30012-1epmVfTSv2rr.png") },
  { title: "One-Punch Man", native: "ワンパンマン", author: "ONE & Yusuke Murata", cover: anilist("bx74347-sZpmNJ5xLwRK.jpg") },
  { title: "March Comes in Like a Lion", native: "3月のライオン", author: "Chica Umino", cover: anilist("bx31224-dxugU08jahRT.jpg") },
  { title: "Sweetness and Lightning", native: "甘々と稲妻", author: "Gido Amagakure", cover: anilist("nx86044-PUh2PtV1ympX.jpg") },
  { title: "Akane-banashi", native: "あかね噺", author: "Yuki Suenaga & Takamasa Moue", cover: anilist("bx144866-ummLIg6x419I.jpg") },
  { title: "Kagurabachi", native: "カグラバチ", author: "Takeru Hokazono", cover: anilist("bx169355-5pqzh1Wb4NOQ.png") },
  { title: "Ultimate Exorcist Kiyoshi", native: "悪祓士のキヨシくん", author: "Shoichi Usui", cover: anilist("bx178509-Iyc0m68gQv8U.png") },
  { title: "Sakamoto Days", native: "SAKAMOTO DAYS", author: "Yuto Suzuki", cover: anilist("bx125828-p78Z8SflkfmO.jpg") },
  { title: "Dandadan", native: "ダンダダン", author: "Yukinobu Tatsu", cover: anilist("bx132029-prGF4gePdSKv.jpg") },
  { title: "The Apothecary Diaries", native: "薬屋のひとりごと", author: "Natsu Hyuga & Nekokurage", cover: anilist("nx99022-Hh2WdyNgR8HM.jpg") },
  { title: "That Time I Got Reincarnated as a Slime", native: "転生したらスライムだった件", author: "Fuse & Taiki Kawakami", cover: anilist("nx86399-NwbRFVh5koqc.jpg") },
  { title: "Re:Zero", native: "Re:ゼロから始める異世界生活", author: "Tappei Nagatsuki & Daichi Matsuse", cover: anilist("nx85736-ujogxQ4eWUQ4.jpg") },
];

export type Series = {
  id: string;
  title: string;
  author: string;
  books: { title: string; cover: string }[];
};

const openLibrary = (id: number) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`;

export const BOOKS: Series[] = [
  {
    id: "wot",
    title: "The Wheel of Time",
    author: "Robert Jordan & Brandon Sanderson",
    books: [
      { title: "The Eye of the World", cover: openLibrary(15087256) },
      { title: "The Great Hunt", cover: openLibrary(182352) },
      { title: "The Dragon Reborn", cover: openLibrary(603239) },
    ],
  },
  {
    id: "cosmere",
    title: "The Cosmere",
    author: "Brandon Sanderson",
    books: [
      { title: "The Way of Kings", cover: openLibrary(14658316) },
      { title: "The Final Empire", cover: openLibrary(14658160) },
      { title: "Warbreaker", cover: openLibrary(14658347) },
    ],
  },
  {
    id: "potter",
    title: "Harry Potter",
    author: "J.K. Rowling",
    books: [
      { title: "Philosopher's Stone", cover: openLibrary(15155833) },
      { title: "Prisoner of Azkaban", cover: openLibrary(10580435) },
      { title: "Deathly Hallows", cover: openLibrary(15158660) },
    ],
  },
];

export const INGREDIENTS = [
  { name: "React", color: "#4cc9f0" },
  { name: "FastAPI", color: "#2a9d8f" },
  { name: "PostgreSQL", color: "#4a6fa5" },
  { name: "Redis", color: "#d94b3d" },
  { name: "Docker", color: "#3a86ff" },
  { name: "TypeScript", color: "#5b7fd1" },
  { name: "Curiosity", color: "#f4a62a" },
  { name: "Chai", color: "#a8703f" },
];

export const SIDE_QUESTS = [
  {
    name: "Remote Atlas",
    tag: "Python · SQLite",
    blurb: "A local workspace for exploring companies and keeping a remote job search organised.",
    url: "https://github.com/Shahid0324-GIT/remote_atlas",
  },
  {
    name: "Orbit",
    tag: "In progress",
    blurb: "A project management platform designed to grow from a modular monolith into distributed services.",
    url: "https://github.com/Shahid0324-GIT/orbit-platform",
  },
  {
    name: "FinTech Core API",
    tag: "NestJS · RabbitMQ",
    blurb: "A learning project on wallets, ledger transactions, row-level locking and background jobs.",
    url: "https://github.com/Shahid0324-GIT/payments-nestjs",
  },
];
