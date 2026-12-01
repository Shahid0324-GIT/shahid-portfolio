// What Byte can answer on the visitor's own device. Every sentence is built from the
// same data that draws the site, so it cannot say anything the site does not.
import type { ChatAction, HOBBY_TABS, SECTIONS } from "@/utils/chat";
import { DATA, PROJECTS, SKILLS, SOCIALS, TECH_SKILLS, WORK } from "@/utils/constants";
import { BOOKS, GAMES, INGREDIENTS, MANGA } from "@/utils/hobbies";
import { findTrack, clean } from "@/utils/music-search";
import { STAR_WARS, MCU } from "@/utils/screen";
import { TRACKS } from "@/utils/tracks";

export type Reply = {
  text: string;
  /** Carried out at once, for things the visitor asked to happen. */
  actions?: ChatAction[];
  /** A button the visitor may tap. */
  offer?: { label: string; action: ChatAction };
  /** A song to offer, or "" to offer the track list. */
  song?: string;
};

const list = (items: string[]) => items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items[0] ?? "";
const some = (items: string[], count: number) => items.length > count ? `${items.slice(0, count).join(", ")} and ${items.length - count} more` : list(items);
const action = (name: string, args: Record<string, string> = {}): ChatAction => ({ name, args });
const open = (label: string, section: (typeof SECTIONS)[number]) => ({ label, action: action("go_to", { section }) });
const tab = (label: string, name: (typeof HOBBY_TABS)[number]) => ({ label, action: action("open_hobby", { tab: name }) });
const emailLine = `Email ${DATA.email} to ask.`;
const years = DATA.experience.toLowerCase();

type Intent = { examples: string[]; reply: () => Reply };

/** Questions are matched to these by meaning, so the examples only need to be typical. */
const INTENTS: Record<string, Intent> = {
  greet: { examples: ["hey byte", "hi there bot", "hi", "hello", "hey there", "good morning", "good evening", "yo", "salam"],
    reply: () => ({ text: "Hello! Ask me about Shahid's work, projects or hobbies." }) },
  thanks: { examples: ["thx", "thanks so much", "thank you", "thanks a lot", "that was helpful", "great, thanks", "awesome answer", "cool"],
    reply: () => ({ text: "Happy to help. Anything else about Shahid?" }) },
  bye: { examples: ["bye", "goodbye", "see you later", "that is all for now"],
    reply: () => ({ text: "Bye! Thanks for stopping by the campfire." }) },
  identity: { examples: ["who am I talking to", "who is this", "who are you", "what are you", "what is your name", "are you a robot", "are you an AI", "who made you"],
    reply: () => ({ text: "I'm Byte, a small robot guide to this portfolio. Quick answers run on your device; harder ones go to Google's Gemini." }) },
  help: { examples: ["what sort of things can I ask", "what can you do", "help", "what can I ask you", "how does this work", "give me some ideas of questions"],
    reply: () => ({ text: "Ask about Shahid's experience, skills, projects or hobbies. I can also play a song, open a section or switch the theme." }) },
  about: { examples: ["give me an intro", "tell me about this person", "who is this developer", "who is Shahid", "tell me about Shahid", "introduce the owner", "give me a short summary", "what does Shahid do", "who made this portfolio"],
    reply: () => ({ text: `${DATA.name} is a ${DATA.role.toLowerCase()} based in ${DATA.location}, with ${years} of experience building interfaces, APIs and data systems.`, offer: open("See the character sheet", "about") }) },
  role: { examples: ["what is their job title", "what kind of developer are they", "are they a frontend or backend developer", "what role do they do", "is Shahid full stack"],
    reply: () => ({ text: `Shahid is a ${DATA.role.toLowerCase()}, working across the frontend, backend and database.` }) },
  years: { examples: ["how long have they been a developer", "since when have they been programming", "how many years of experience", "how long have they been working", "how experienced is Shahid", "when did they start their career", "is Shahid senior or junior"],
    reply: () => ({ text: `${DATA.experience.replace("Years", "years")} of experience, starting in April 2023.`, offer: open("See the experience", "experience") }) },
  current: { examples: ["which company are they at right now", "where do they work now", "current company", "latest job", "most recent role", "what is Shahid working on these days", "are they employed"],
    reply: () => ({ text: `The most recent role listed is ${WORK[0].role} at ${WORK[0].company}, ${WORK[0].period}. ${WORK[0].description}`, offer: open("See the experience", "experience") }) },
  history: { examples: ["walk me through the job history", "where have they worked", "work experience", "previous jobs", "career history", "list the companies", "show me the employment history"],
    reply: () => ({ text: WORK.map(job => `${job.role} at ${job.company} (${job.period})`).join(". ") + ".", offer: open("See the experience", "experience") }) },
  impact: { examples: ["biggest achievements", "what results have they delivered", "what are they proud of", "measurable impact", "why should we hire them", "what are their strengths"],
    reply: () => ({ text: "Highlights: initial load times cut by 40%, Lighthouse scores above 95, over 300 students mentored and more than 500 student projects debugged.", offer: open("See the experience", "experience") }) },
  mentoring: { examples: ["coached junior developers", "helped other developers learn", "have they mentored anyone", "teaching experience", "did Shahid teach students", "leadership and mentoring"],
    reply: () => ({ text: "At NxtWave, Shahid mentored over 300 students in React, JavaScript and REST APIs, and debugged more than 500 student projects." }) },
  skills: { examples: ["what technologies are they comfortable with", "what are their skills", "tech stack", "which technologies do they use", "what can Shahid build with", "list the tools they know"],
    reply: () => ({ text: `Mainly ${list(["TypeScript", "Python", "C#", "Next.js", "React", "Vue", "FastAPI", "NestJS", "PostgreSQL", "Redis", "Docker"])}.`, offer: open("See all the skills", "skills") }) },
  frontend: { examples: ["frontend skills", "which UI frameworks do they know", "what do they use for the client side", "web interface technologies"],
    reply: () => ({ text: `On the frontend: ${list(SKILLS.frontend)}.`, offer: open("See all the skills", "skills") }) },
  backend: { examples: ["backend skills", "which server frameworks do they use", "API development experience", "server side technologies"],
    reply: () => ({ text: `On the backend: ${list(SKILLS.backend)}.`, offer: open("See all the skills", "skills") }) },
  database: { examples: ["which databases do they know", "database experience", "data storage technologies", "do they know any ORMs"],
    reply: () => ({ text: `For data: ${list(SKILLS.database)}.` }) },
  languages: { examples: ["which programming languages", "what languages do they code in", "main coding language"],
    reply: () => ({ text: `Programming languages: ${list(SKILLS.languages)}.` }) },
  ai: { examples: ["AI experience", "have they worked with large language models", "any machine learning or AI projects", "experience building chatbots", "agent projects"],
    reply: () => ({ text: "At PropertyLoop Shahid built AI-powered platforms, including a chatbot feedback system. Chronicles, ForgeFSD and Reverse ATS use language models too.", offer: open("See the projects", "projects") }) },
  projects: { examples: ["show me what they have made", "what have they created", "what have they built", "show me the projects", "portfolio work", "what did Shahid make", "any side projects", "list the apps"],
    reply: () => ({ text: `${PROJECTS.length} main projects: ${list(PROJECTS.map(project => project.title))}. Name one and I'll tell you about it.`, offer: open("See the projects", "projects") }) },
  demos: { examples: ["which projects have a live demo", "can I try any of the apps", "are the projects deployed", "links to live websites"],
    reply: () => ({ text: `Live demos: ${list(PROJECTS.filter(project => project.links.live).map(project => project.title))}.`, offer: open("See the projects", "projects") }) },
  contact: { examples: ["best way to reach out", "how to get hold of them", "how can I contact them", "what is the email address", "get in touch", "I want to send a message", "how do I reach Shahid"],
    reply: () => ({ text: `Email ${DATA.email}. LinkedIn and GitHub are linked at the bottom of the page.`, offer: open("Go to contact", "contact") }) },
  hire: { examples: ["are they looking for a job", "open to new opportunities", "are they open to work", "can I hire Shahid", "is Shahid available", "looking for a developer for our team", "notice period", "do they do freelance"],
    reply: () => ({ text: `The site doesn't list availability. ${emailLine}`, offer: open("Go to contact", "contact") }) },
  github: { examples: ["github profile", "where is their code", "source code repositories", "show me their github"],
    reply: () => ({ text: `GitHub: ${SOCIALS.github}` }) },
  linkedin: { examples: ["linkedin profile", "connect on linkedin", "share the linkedin link"],
    reply: () => ({ text: `LinkedIn: ${SOCIALS.linkedin}` }) },
  resume: { examples: ["can I see the resume", "download the CV", "resume pdf", "curriculum vitae"],
    reply: () => ({ text: "There's a one-page resume view with a PDF download.", offer: open("Open the resume", "resume") }) },
  location: { examples: ["which country is this developer in", "where do they live", "where are they based", "which country are they from", "what city do they live in", "location and time zone", "do they work remotely"],
    reply: () => ({ text: `Shahid is based in ${DATA.location}. The listed roles were all remote.` }) },
  education: { examples: ["did they go to college", "did they go to school for this", "what did they study", "which university", "degree and education", "academic background", "certifications"],
    reply: () => ({ text: `The site doesn't list education. The resume may help, or ${emailLine.toLowerCase()}`, offer: open("Open the resume", "resume") }) },
  personal: { examples: ["what is their age", "date of birth", "do they have a family", "how old is Shahid", "are they married", "what is their religion", "salary expectations", "how much do they earn", "phone number", "home address", "political views"],
    reply: () => ({ text: "I don't cover personal details. I can tell you about work, projects and hobbies." }) },
  hobbies: { examples: ["what do they enjoy outside of coding", "interests apart from programming", "what are their hobbies", "what do they do for fun", "free time interests", "what do they do outside work", "what do they like"],
    reply: () => ({ text: "Off the clock: gaming, manga, fantasy books, cooking, Star Wars and Marvel.", offer: open("See the hobbies", "offclock") }) },
  games: { examples: ["what games do they play", "favourite video games list", "are they a gamer", "which games are on the shelf", "gaming interests"],
    reply: () => ({ text: `${GAMES.length} games are on the shelf, including ${some(GAMES.map(game => game.title), 8)}.`, offer: tab("Open the game shelf", "games") }) },
  manga: { examples: ["what manga do they read", "do they like anime", "which comics are on the pile", "manga recommendations from the shelf"],
    reply: () => ({ text: `${MANGA.length} manga are on the pile, including ${some(MANGA.map(manga => manga.title), 8)}.`, offer: tab("Open the manga stack", "manga") }) },
  books: { examples: ["what books have they read", "do they like fantasy novels", "reading list", "which authors do they enjoy"],
    reply: () => ({ text: `Fantasy series: ${list(BOOKS.map(series => `${series.title} by ${series.author}`))}.`, offer: tab("Open the bookshelf", "books") }) },
  starwars: { examples: ["into the star wars universe", "do they like star wars", "star wars films and shows watched", "are they a jedi fan"],
    reply: () => ({ text: `Yes. All ${STAR_WARS.length} Star Wars films and shows on the shelf have been watched.`, offer: tab("Open Star Wars", "starwars") }) },
  mcu: { examples: ["do they like movies", "which films do they enjoy", "do they like marvel", "marvel movies watched", "superhero films", "are they an MCU fan"],
    reply: () => ({ text: `Yes. All ${MCU.length} Marvel titles on the shelf have been watched.`, offer: tab("Open Marvel", "mcu") }) },
  cooking: { examples: ["can they cook", "are they good in the kitchen", "do they cook", "cooking hobby", "what food do they make", "kitchen skills"],
    reply: () => ({ text: `Shahid enjoys cooking. The Kitchen tab is a playful pot mixing ${list(INGREDIENTS.map(item => item.name))}.`, offer: tab("Visit the kitchen", "kitchen") }) },
  music: { examples: ["what music is on the site", "show me the playlist", "soundtracks available", "can I listen to something", "play some music"],
    reply: () => ({ text: "Games, manga, books, Star Wars and Marvel all have songs. Say \"play\" and a name, or browse the list.", song: "" }) },
  website: { examples: ["how did they make this site", "how was this website built", "what tech does this site use", "which framework is this portfolio", "why does the site look like a game"],
    reply: () => ({ text: "This site uses Next.js, React, TypeScript, Tailwind CSS and Framer Motion, designed as a game save file with manga panels." }) },
  offtopic: { examples: ["write a function to sort a list", "what is the weather like in London", "tell me something funny", "book me a flight", "write me some code", "solve this maths problem", "what is the weather today", "tell me a joke", "who won the match", "translate this sentence", "latest news", "what do you think about politics", "do my homework", "recipe for biryani"],
    reply: () => ({ text: "That's outside what I cover. Ask me about Shahid's work, projects or hobbies." }) },
};

export const EXAMPLES = Object.entries(INTENTS).flatMap(([intent, { examples }]) => examples.map(text => ({ intent, text })));
export const answerIntent = (intent: string) => INTENTS[intent]?.reply() ?? null;

/**
 * Names and pronouns for the owner appear in most questions, so they say nothing about
 * which question it is. Taking them out of both sides improves the match.
 */
export const gist = (text: string) => text.toLowerCase()
  .replace(/(mohammed|jameel|shahid|this (person|developer|guy)|the (owner|developer)|they|them|their|theirs|he|him|his|she|her)(['’]s)?/g, " ")
  .replace(/s+/g, " ").trim() || text.toLowerCase();

/** How close in meaning a question must be before Byte answers it itself. */
export const CONFIDENT = .55;

/** Questions that ask for reasons, opinions or comparisons are better left to the language model. */
export const needsThought = (text: string) =>
  text.split(/\s+/).length > 18 || /\b(why|explain|compare|difference|summari[sz]e|recommend|favou?rite|best|hardest|opinion|think about|would|should)\b/i.test(text);

const normal = (text: string) => ` ${clean(text.replace(/c#/gi, "csharp").replace(/\.net\b/gi, " dotnet").replace(/\.js\b/gi, "js"))} `;
const mentions = (text: string, name: string) => text.includes(normal(name));
const longestFirst = <T,>(items: T[], name: (item: T) => string) => [...items].sort((a, b) => name(b).length - name(a).length);

const PROJECT_NAMES: [string, string][] = PROJECTS.flatMap(project => [[project.title, project.id], [project.id.replace(/-/g, " "), project.id]] as [string, string][])
  .concat([["forge fsd", "forge-fsd"], ["git pulse", "gitpulse"], ["pastebin", "pastebin-lite"], ["reverse ats", "reverse-ats"]]);
const COMPANY_NAMES: [string, string][] = [["propertyloop", "propertyloop"], ["property loop", "propertyloop"], ["quantumloop", "propertyloop"], ["codseg", "codseg"], ["paradigm shift", "codseg"], ["nxtwave", "nxtwave"], ["next wave", "nxtwave"]];
const SKILL_NAMES: [string, string][] = [
  ...[...new Set([...Object.values(SKILLS).flat(), ...TECH_SKILLS.map(skill => skill.name)].map(skill => skill.replace(/\s*\(.*\)/, "")))].map(skill => [skill, skill] as [string, string]),
  ["react", "React"], ["nextjs", "Next.js"], ["vue", "Vue.js"], ["nuxt", "Nuxt.js"], ["node", "Node.js"], ["express", "Express.js"], ["tailwind", "Tailwind CSS"],
  ["postgres", "PostgreSQL"], ["mongo", "MongoDB"], ["prisma", "Prisma ORM"], ["dotnet", "ASP.NET Core"], ["html", "HTML5"], ["css", "CSS3"], ["rest", "REST APIs"],
  ["jwt", "JWT Auth"], ["oauth", "OAuth 2.0"], ["azure", "Azure Functions"],
];
// Common questions about tools that are not on the list.
const UNLISTED = ["java", "golang", "rust", "angular", "svelte", "kubernetes", "aws", "gcp", "php", "laravel", "flutter", "swift", "kotlin", "ruby", "graphql", "terraform", "spring"];

function projectReply(id: string): Reply {
  const project = PROJECTS.find(item => item.id === id)!;
  return {
    text: `${project.title}: ${project.description} Built with ${list(project.tech)}.${project.links.live ? " It has a live demo." : ""}`,
    offer: { label: `Open ${project.title}`, action: action("open_project", { id }) },
  };
}

function skillReply(skill: string): Reply {
  const used = PROJECTS.filter(project => project.tech.some(tech => normal(tech).includes(normal(skill.replace(/\s*(Core|APIs|Auth|ORM|CSS|\d.*)$/, "")).trim()))).map(project => project.title);
  const where = used.length ? ` Used in ${list(used)}.` : skill === "Azure Functions" ? " Used at PropertyLoop." : "";
  return { text: `Yes, ${skill} is part of Shahid's toolkit.${where}`, offer: open("See all the skills", "skills") };
}

const SECTION_WORDS: Record<string, (typeof SECTIONS)[number]> = {
  about: "about", profile: "about", skills: "skills", inventory: "skills", projects: "projects", work: "projects", quests: "projects",
  experience: "experience", jobs: "experience", contact: "contact", resume: "resume", cv: "resume", hobbies: "offclock", "off hours": "offclock",
};
const TAB_WORDS: Record<string, (typeof HOBBY_TABS)[number]> = {
  games: "games", "game shelf": "games", manga: "manga", books: "books", bookshelf: "books", kitchen: "kitchen", cooking: "kitchen",
  "star wars": "starwars", marvel: "mcu", mcu: "mcu",
};

// Words that settle which question it is. The first match wins.
const KEYWORDS: [RegExp, string][] = [
  [/ full ?stack | (front|back) ?end (or|developer) /, "role"],
  [/ how (long|many years|experienced) | experience level | years of experience /, "years"],
  [/ (salary|age|how old|married|religion|religious|phone number|home address) /, "personal"],
  [/ (email|e mail|mail id|contact|message|reach out|get in touch|reach) /, "contact"],
  [/ (weather|joke|poem|homework) /, "offtopic"],
  [/ (cook|cooks|cooking|kitchen) /, "cooking"],
  [/ (accomplishments?|accomplished|achievements?|achieved) /, "impact"],
  [/ (user interfaces?|ui|front ?end) /, "frontend"],
  [/ (back ?end|server side) /, "backend"],
  [/ (books|bookshelf|novels?) /, "books"],
  [/ (marvel|superheroe?s?|mcu) /, "mcu"],
  [/ star wars /, "starwars"],
  [/ (current|currently|right now) /, "current"],
  [/ (employment|work history|job history) /, "history"],
];

/** Commands and questions that name something. These need no model at all. */
export function answerDirectly(raw: string): Reply | null {
  const text = normal(raw);
  const bare = text.trim();

  if (/^(please |can you |could you )?play /.test(bare)) {
    const song = findTrack(raw);
    if (song) return { text: `Found it: ${TRACKS[song].title} by ${TRACKS[song].artist}. Tap to play.`, song };
    if (!/^(please |can you |could you )?play (some |any )?(music|song|songs|something)/.test(bare)) return { text: "I couldn't find that one. Have a look through the track list.", song: "" };
  }
  if (/^(stop|pause|mute)( the| this)?( music| song| player)?$/.test(bare)) return { text: "Stopping the music.", actions: [action("stop_music")] };

  const theme = bare.match(/\b(dark|light) (mode|theme)\b/)?.[1] ?? bare.match(/^(?:switch|change|turn) (?:it |the site )?(?:to )?(dark|light)$/)?.[1];
  if (theme) return { text: `Switched to the ${theme} theme.`, actions: [action("set_theme", { mode: theme })] };

  const wanted = bare.match(/^(?:please |can you |could you )?(?:open|show|go to|take me to|scroll to|jump to)(?: me)?(?: the| their| your)? (.+?)(?: section| tab| page)?$/)?.[1];
  if (wanted) {
    const project = longestFirst(PROJECT_NAMES, item => item[0]).find(([name]) => ` ${wanted} `.includes(normal(name)));
    if (project) return { text: `Opening ${PROJECTS.find(item => item.id === project[1])!.title}.`, actions: [action("open_project", { id: project[1] })] };
    if (TAB_WORDS[wanted]) return { text: "Opening that tab.", actions: [action("open_hobby", { tab: TAB_WORDS[wanted] })] };
    if (SECTION_WORDS[wanted]) return { text: "Taking you there.", actions: [action("go_to", { section: SECTION_WORDS[wanted] })] };
  }
  if (needsThought(raw)) return null;

  const project = longestFirst(PROJECT_NAMES, item => item[0]).find(([name]) => mentions(text, name));
  if (project) return projectReply(project[1]);
  const company = COMPANY_NAMES.find(([name]) => mentions(text, name));
  if (company) {
    const job = WORK.find(item => item.id === company[1])!;
    return { text: `${job.role} at ${job.company}, ${job.period}. ${job.description}`, offer: open("See the experience", "experience") };
  }

  // "Does Shahid know X?" Short questions like "React?" count too.
  if (/ (know|knows|use|uses|used|using|experience|familiar|worked|skilled|good at|comfortable) /.test(text) || bare.split(" ").length <= 2) {
    const skill = longestFirst(SKILL_NAMES, item => item[0]).find(([name]) => mentions(text, name));
    if (skill) return skillReply(skill[1]);
    const missing = UNLISTED.find(name => mentions(text, name));
    if (missing) return { text: `${missing[0].toUpperCase() + missing.slice(1)} isn't listed among Shahid's skills. ${emailLine}` };
  }

  // "Have they played, read or watched X?"
  const shelves: [RegExp, { name: string; line: string; offer: Reply["offer"] }[]][] = [
    [/ (play|plays|played|playing) /, GAMES.map(game => ({ name: game.title, line: `${game.title} is on Shahid's game shelf.`, offer: tab("Open the game shelf", "games") }))],
    [/ (read|reads|reading) /, [
      ...MANGA.map(manga => ({ name: manga.title, line: `Yes, ${manga.title} by ${manga.author} is on the manga pile.`, offer: tab("Open the manga stack", "manga") })),
      ...BOOKS.flatMap(series => [series.title, series.title.replace(/^The /, ""), ...series.books.map(book => book.title)].map(name => ({ name, line: `Yes, ${name} is on the bookshelf (${series.title}).`, offer: tab("Open the bookshelf", "books") }))),
    ]],
    [/ (watch|watched|watching|seen|see) /, [
      ...STAR_WARS.map(item => ({ name: item.title, line: `Yes, ${item.title} is on the Star Wars shelf, all watched.`, offer: tab("Open Star Wars", "starwars") })),
      ...MCU.map(item => ({ name: item.title, line: `Yes, ${item.title} is on the Marvel shelf, all watched.`, offer: tab("Open Marvel", "mcu") })),
    ]],
  ];
  for (const [verb, items] of shelves) {
    if (!verb.test(text)) continue;
    const item = longestFirst(items, entry => entry.name).find(entry => mentions(text, entry.name));
    if (item) return { text: item.line, offer: item.offer, song: findTrack(item.name) ?? undefined };
  }
  const keyword = KEYWORDS.find(([pattern]) => pattern.test(text));
  return keyword ? answerIntent(keyword[1]) : null;
}
