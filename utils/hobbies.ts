// Personal content for the "off the clock" parts of the portfolio.
// Cover images are copyrighted by their publishers. They are loaded from the
// services listed in public/projects/SOURCES.md and are not stored in this repo.

export type Game = {
  title: string;
  /** Which entry in the series the cover shows. */
  edition: string;
  cover: string;
  /** Optional: add your own one-line memory here and it appears when selected. */
  note?: string;
  /** For games that change with each version, shown on the cover. */
  version?: string;
  /** Which part of a wide picture to keep when it is cut to the cover shape. */
  focus?: string;
};

const steam = (id: number) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900_2x.jpg`;
const wikipedia = (path: string) => `https://upload.wikimedia.org/wikipedia/en/${path}`;
const appStore = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/960x720bb.jpg`;
const steamAsset = (path: string) => `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${path}`;

export const GAMES: Game[] = [
  { title: "Elden Ring", edition: "Elden Ring", cover: steam(1245620) },
  { title: "Dark Souls", edition: "Dark Souls III", cover: steam(374320) },
  { title: "Prince of Persia", edition: "The Lost Crown", cover: steam(2751000) },
  { title: "Assassin's Creed", edition: "Odyssey", cover: steam(812140) },
  { title: "Marvel's Spider-Man", edition: "Remastered", cover: steam(1817070) },
  { title: "Batman", edition: "Arkham Knight", cover: steam(208650) },
  { title: "Tomb Raider", edition: "Tomb Raider (2013)", cover: steam(203160) },
  { title: "Uncharted", edition: "Legacy of Thieves Collection", cover: steam(1659420) },
  { title: "Ghost of Tsushima", edition: "Director's Cut", cover: steam(2215430) },
  { title: "God of War", edition: "God of War (2018)", cover: steam(1593500) },
  // The version games show official key art for the version named, so update both together.
  { title: "Genshin Impact", edition: "Version 7.2, Hour of Ruin", version: "Version 7.2", focus: "20% center", cover: appStore("PurpleSource211/v4/9c/57/09/9c57096c-000f-08e7-1f0c-c733b17e7453/EN-1.jpg") },
  { title: "Honkai: Star Rail", edition: "Version 4.7, Now, Lay Laughter to All Stars", version: "Version 4.7", focus: "70% center", cover: appStore("PurpleSource211/v4/51/30/9b/51309b22-0b19-085a-edec-f396ac552773/EN-2732_U00d72048-0-4.7KV.jpg") },
  { title: "Wuthering Waves", edition: "Wuthering Waves", cover: steamAsset("3513350/075494dcac9d43280880c549c9c0c783020ae7e1/library_capsule_2x.jpg") },
  { title: "Rayman", edition: "Rayman Legends", cover: wikipedia("f/f6/Rayman_Legends_Box_Art.jpg") },
  { title: "Ori and the Blind Forest", edition: "Definitive Edition", cover: steam(387290) },
  { title: "Ori and the Will of the Wisps", edition: "Ori and the Will of the Wisps", cover: steam(1057090) },
  { title: "Hollow Knight", edition: "Hollow Knight", cover: steam(367520) },
  { title: "Hollow Knight: Silksong", edition: "Silksong", cover: steam(1030300) },
  { title: "Metroid Dread", edition: "Metroid Dread", cover: wikipedia("f/f7/Metroid_Dread_Banner.png") },
  { title: "Cyberpunk 2077", edition: "Cyberpunk 2077", cover: steam(1091500) },
  { title: "Call of Duty", edition: "Call of Duty 4: Modern Warfare", cover: steam(7940) },
  { title: "Battlefield", edition: "Battlefield 1", cover: steam(1238840) },
  { title: "Ghost Recon: Future Soldier", edition: "Tom Clancy's Ghost Recon: Future Soldier", cover: wikipedia("c/c4/Tom_Clancy_Ghost_Recon_Future_Soldier_Game_Cover.jpg") },
  { title: "Ghost Recon Wildlands", edition: "Tom Clancy's Ghost Recon Wildlands", cover: steam(460930) },
  { title: "Splinter Cell: Blacklist", edition: "Tom Clancy's Splinter Cell: Blacklist", cover: wikipedia("4/47/Tom_Clancy%27s_Splinter_Cell_Blacklist_box_art.png") },
  { title: "Castlevania", edition: "Advance Collection", cover: steam(1552550) },
  { title: "Silent Hill", edition: "Silent Hill 2", cover: steam(2124490) },
  { title: "Control", edition: "Ultimate Edition", cover: steam(870780) },
  { title: "Devil May Cry", edition: "Devil May Cry 5", cover: steam(601150) },
  { title: "Red Dead Redemption 2", edition: "Red Dead Redemption 2", cover: steam(1174180) },
  { title: "Horizon Zero Dawn", edition: "Remastered", cover: steam(2561580) },
  { title: "Metal Gear Solid V", edition: "The Phantom Pain", cover: steam(287700) },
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
  { title: "Delicious in Dungeon", native: "ダンジョン飯", author: "Ryoko Kui", cover: anilist("bx86082-MXizJxzbijdd.jpg") },
  { title: "Frieren: Beyond Journey's End", native: "葬送のフリーレン", author: "Kanehito Yamada & Tsukasa Abe", cover: anilist("bx118586-CXKgWikBFQgS.jpg") },
  { title: "Spy x Family", native: "SPY×FAMILY", author: "Tatsuya Endo", cover: anilist("bx108556-NHjkz0BNJhLx.jpg") },
  { title: "Haikyu!!", native: "ハイキュー！！", author: "Haruichi Furudate", cover: anilist("bx65243-mR4MnJFmfaOF.png") },
  { title: "Slam Dunk", native: "SLAM DUNK", author: "Takehiko Inoue", cover: anilist("bx30051-5KJyPlO7z5F4.png") },
  { title: "Hunter x Hunter", native: "HUNTER×HUNTER", author: "Yoshihiro Togashi", cover: anilist("bx30026-uCvXMudMzmwI.jpg") },
  { title: "Fullmetal Alchemist", native: "鋼の錬金術師", author: "Hiromu Arakawa", cover: anilist("bx30025-mpPVpCKFTowt.png") },
  { title: "Attack on Titan", native: "進撃の巨人", author: "Hajime Isayama", cover: anilist("bx53390-1RsuABC34P9D.jpg") },
  { title: "Demon Slayer", native: "鬼滅の刃", author: "Koyoharu Gotouge", cover: anilist("bx87216-c9bSNVD10UuD.png") },
  { title: "Jujutsu Kaisen", native: "呪術廻戦", author: "Gege Akutami", cover: anilist("bx101517-H3TdM3g5ZUe9.jpg") },
  { title: "My Hero Academia", native: "僕のヒーローアカデミア", author: "Kohei Horikoshi", cover: anilist("bx85486-INqnYx8gL3eX.jpg") },
  { title: "Vinland Saga", native: "ヴィンランド・サガ", author: "Makoto Yukimura", cover: anilist("bx30642-0mjRDkf4THpo.jpg") },
  { title: "Vagabond", native: "バガボンド", author: "Takehiko Inoue", cover: anilist("bx30656-9mW113O7rDnA.png") },
  { title: "Dragon Ball", native: "ドラゴンボール", author: "Akira Toriyama", cover: anilist("bx30042-4SetGiEbGc9x.jpg") },
  { title: "The Promised Neverland", native: "約束のネバーランド", author: "Kaiu Shirai & Posuka Demizu", cover: anilist("bx87423-gPNtu8QbGped.jpg") },
  { title: "Dr. Stone", native: "Dr.STONE", author: "Riichiro Inagaki & Boichi", cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/b98416-L44f4idEGMAX.jpg" },
  { title: "Mob Psycho 100", native: "モブサイコ100", author: "ONE", cover: anilist("nx85189-06aXUBq5jwce.jpg") },
  { title: "Kaiju No. 8", native: "怪獣８号", author: "Naoya Matsumoto", cover: anilist("bx120760-MtXvMgujLBpe.jpg") },
  { title: "Blue Lock", native: "ブルーロック", author: "Muneyuki Kaneshiro & Yusuke Nomura", cover: anilist("bx106130-yPNeuSu75ey1.jpg") },
  { title: "Assassination Classroom", native: "暗殺教室", author: "Yusei Matsui", cover: anilist("bx69883-zDt4DUXkQS5N.png") },
  { title: "Yotsuba&!", native: "よつばと！", author: "Kiyohiko Azuma", cover: anilist("bx30104-sUVzNlTWZ5cu.jpg") },
  // Comedy
  { title: "The Disastrous Life of Saiki K.", native: "斉木楠雄のΨ難", author: "Shuichi Aso", cover: anilist("bx67755-pP4eYGRHFzaM.jpg") },
  { title: "Barakamon", native: "ばらかもん", author: "Satsuki Yoshino", cover: anilist("nx47051-2Qdu2XyoAv1z.jpg") },
  { title: "Gintama", native: "銀魂", author: "Hideaki Sorachi", cover: anilist("bx30044-vPmoz3vTPvZs.jpg") },
  { title: "Nichijou", native: "日常", author: "Keiichi Arawi", cover: anilist("bx33082-YrGJ9Tj3UJ3a.png") },
  { title: "Komi Can't Communicate", native: "古見さんは、コミュ症です。", author: "Tomohito Oda", cover: anilist("bx97852-M7vlc2OGR2gp.jpg") },
  { title: "The Way of the Househusband", native: "極主夫道", author: "Kousuke Oono", cover: anilist("nx101233-ipG2rYitNxyd.jpg") },
  { title: "Daily Lives of High School Boys", native: "男子高校生の日常", author: "Yasunobu Yamauchi", cover: anilist("nx56144-9XxJWQTZFoJW.jpg") },
  { title: "Azumanga Daioh", native: "あずまんが大王", author: "Kiyohiko Azuma", cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/n30085-EiFHtQfdeHjp.jpg" },
  { title: "Kaguya-sama: Love Is War", native: "かぐや様は告らせたい", author: "Aka Akasaka", cover: anilist("bx86635-EdaLQmsn86Fy.png") },
  { title: "Mashle: Magic and Muscles", native: "マッシュル-MASHLE-", author: "Hajime Komoto", cover: anilist("bx114960-pivAwNQDdiBa.jpg") },
  { title: "Hinamatsuri", native: "ヒナまつり", author: "Masao Ohtake", cover: anilist("bx66413-MHIcMzhhOCjd.jpg") },
  { title: "Monthly Girls' Nozaki-kun", native: "月刊少女野崎くん", author: "Izumi Tsubaki", cover: anilist("nx59211-ltc4FW9inrms.jpg") },
  { title: "Skip and Loafer", native: "スキップとローファー", author: "Misaki Takamatsu", cover: anilist("bx109285-HmBZpzsO2zxd.jpg") },
  { title: "School Babysitters", native: "学園ベビーシッターズ", author: "Hari Tokeino", cover: anilist("nx46922-tdLvDn26ha2n.jpg") },
];

export type Book = { title: string; label: string; cover: string };
export type Series = {
  id: string;
  title: string;
  author: string;
  /** Positions of the three covers fanned out on the series card. */
  fan: [number, number, number];
  books: Book[];
};

const openLibrary = (id: number) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`;
const appleBooks = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/600x900bb.jpg`;

export const BOOKS: Series[] = [
  {
    id: "wot",
    title: "The Wheel of Time",
    author: "Robert Jordan & Brandon Sanderson",
    fan: [1, 2, 3],
    books: [
      { title: "New Spring", label: "Prequel", cover: openLibrary(886234) },
      { title: "The Eye of the World", label: "Book 1", cover: openLibrary(15087256) },
      { title: "The Great Hunt", label: "Book 2", cover: openLibrary(182352) },
      { title: "The Dragon Reborn", label: "Book 3", cover: openLibrary(603239) },
      { title: "The Shadow Rising", label: "Book 4", cover: openLibrary(603240) },
      { title: "The Fires of Heaven", label: "Book 5", cover: openLibrary(603821) },
      { title: "Lord of Chaos", label: "Book 6", cover: openLibrary(182398) },
      { title: "A Crown of Swords", label: "Book 7", cover: appleBooks("Publication115/v4/66/e9/d8/66e9d884-82a1-05fb-4faf-86a3887691af/9781429960571.jpg") },
      { title: "The Path of Daggers", label: "Book 8", cover: openLibrary(182462) },
      { title: "Winter's Heart", label: "Book 9", cover: appleBooks("Publication115/v4/96/33/c0/9633c054-6901-9acd-447d-cd4dac65d87d/9781429960687.jpg") },
      { title: "Crossroads of Twilight", label: "Book 10", cover: openLibrary(604208) },
      { title: "Knife of Dreams", label: "Book 11", cover: appleBooks("Publication115/v4/e2/cb/ba/e2cbba04-afd2-3566-de5c-bb4488bd9760/9781429960816.jpg") },
      { title: "The Gathering Storm", label: "Book 12", cover: openLibrary(14658062) },
      { title: "Towers of Midnight", label: "Book 13", cover: openLibrary(14658162) },
      { title: "A Memory of Light", label: "Book 14", cover: openLibrary(14658328) },
    ],
  },
  {
    // The Cosmere has no single reading order, so these are listed by year of release.
    id: "cosmere",
    title: "The Cosmere",
    author: "Brandon Sanderson",
    fan: [5, 1, 4],
    books: [
      { title: "Elantris", label: "2005", cover: openLibrary(14658083) },
      { title: "The Final Empire", label: "2006", cover: openLibrary(14658160) },
      { title: "The Well of Ascension", label: "2007", cover: openLibrary(14658341) },
      { title: "The Hero of Ages", label: "2008", cover: openLibrary(14658094) },
      { title: "Warbreaker", label: "2009", cover: openLibrary(14658347) },
      { title: "The Way of Kings", label: "2010", cover: openLibrary(14658316) },
      { title: "The Alloy of Law", label: "2011", cover: openLibrary(14658081) },
      { title: "The Emperor's Soul", label: "2012", cover: openLibrary(14658408) },
      { title: "Words of Radiance", label: "2014", cover: openLibrary(14658334) },
      { title: "Shadows of Self", label: "2015", cover: openLibrary(14658321) },
      { title: "The Bands of Mourning", label: "2016", cover: openLibrary(14658335) },
      { title: "Arcanum Unbounded", label: "2016", cover: openLibrary(14658368) },
      { title: "Edgedancer", label: "2016", cover: openLibrary(14658530) },
      { title: "Oathbringer", label: "2017", cover: openLibrary(14658111) },
      { title: "Dawnshard", label: "2020", cover: appleBooks("Publication124/v4/c6/0e/d2/c60ed246-d6c4-bf52-2332-4a49a87cf4d9/Dawnshard_catalog_cover.jpg") },
      { title: "Rhythm of War", label: "2020", cover: openLibrary(14658361) },
      { title: "The Lost Metal", label: "2022", cover: openLibrary(14658507) },
      { title: "Tress of the Emerald Sea", label: "2023", cover: openLibrary(13143232) },
      { title: "Yumi and the Nightmare Painter", label: "2023", cover: appleBooks("Publication211/v4/25/f2/bd/25f2bdef-64f6-d1c7-5c13-4804bcbb8b5a/5216cb67-38ef-4ea1-8384-0e1262d14d33_cover_image.jpg") },
      { title: "The Sunlit Man", label: "2023", cover: appleBooks("Publication221/v4/2b/ea/2b/2bea2b86-8928-fc78-4b0a-03bf521b0d75/3ca4e17e-dd85-46e2-a213-4c036e3da4d9_cover_image.jpg") },
      { title: "Wind and Truth", label: "2024", cover: appleBooks("Publication211/v4/74/12/d4/7412d47d-fb1c-de98-4dcf-88fe96e6f585/9781250319173.jpg") },
      { title: "Isles of the Emberdark", label: "2025", cover: appleBooks("Publication211/v4/9c/ba/e8/9cbae81e-e64e-7b9b-901a-285530c1ba8c/ae07851e-213b-41c1-b43b-d6ff8bf04ba1_cover_image.jpg") },
    ],
  },
  {
    id: "potter",
    title: "Harry Potter",
    author: "J.K. Rowling",
    fan: [0, 2, 6],
    books: [
      { title: "Philosopher's Stone", label: "Book 1", cover: openLibrary(15155833) },
      { title: "Chamber of Secrets", label: "Book 2", cover: openLibrary(15158664) },
      { title: "Prisoner of Azkaban", label: "Book 3", cover: openLibrary(10580435) },
      { title: "Goblet of Fire", label: "Book 4", cover: appleBooks("Publication221/v4/f4/dd/40/f4dd40fa-574e-ee4d-05f3-a0bbf3517bdd/9781781105870.jpg") },
      { title: "Order of the Phoenix", label: "Book 5", cover: openLibrary(15158666) },
      { title: "Half-Blood Prince", label: "Book 6", cover: openLibrary(10716273) },
      { title: "Deathly Hallows", label: "Book 7", cover: openLibrary(15158660) },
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
