# Mohammed Jameel Shahid — Portfolio

A personal fullstack engineering portfolio built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4.

The design is a "save file": manga panels, game menus and an original campfire scene, with an ink-on-paper light theme and a night-camp dark theme. It draws on gaming, manga, fantasy books and cooking.

Interactive pieces include the campfire, a keyboard-friendly start menu, a four panel comic, a skills inventory, stacked project quests, tabbed hobby shelves (games, manga, books, a cooking pot, Star Wars and Marvel) with themed pop-up animations, achievement toasts and a hidden cheat code, a music player with a track list, and Byte, a faceless robot guide you can chat with. A brief intro cycles the owner's name through English, Arabic and Japanese once per tab session. All motion is built with CSS, canvas and Framer Motion. Illustrations and pixel sprites are original; cover art belongs to its publishers (see `public/projects/SOURCES.md`).

## Run locally

Dependencies are installed with Bun:

```sh
bun install
bun dev
```

Open the local URL printed by Next.js. Production checks:

```sh
bun run build
bun run lint
```

## Byte, the guide bot

Byte first tries to answer on the visitor's own device. After the page loads, a background
thread downloads a small sentence model (all-MiniLM-L6-v2, about 23 MB, from Hugging Face)
and the ONNX runtime (about 4 MB compressed, served by the site). The browser keeps both.
Commands and named things are handled by rules, other questions are matched by meaning to
prepared answers in `utils/answers.ts`, and the download is skipped on data-saver and 2G
connections until the chat is opened. The conversation is kept in the browser for a week.

Questions Byte cannot answer itself go to Google's Gemini API. That needs one server-side
variable, in `.env.local` locally and in the project settings on the host:

```sh
GOOGLE_GEMINI_KEY=your-key
```

Without it, Byte says it is not set up and the rest of the site works as usual.

- A note under the chat box says which questions go to Google, and that the free tier lets
  Google keep and review them.
- `app/api/chat/route.ts` tries `gemini-3.8-flash`, then `gemini-3.6-flash`, then
  `gemini-3.5-flash-lite`, moving on when a model is busy.
- Limits: 10 messages a day per browser, 30 per network address, 150 for the whole site,
  4 a minute, 240 characters a question, and only the last few messages are sent along.
  The browser count is a signed cookie. The other counts are kept in memory, so they restart
  with the server; Google's own quota is the hard limit.
- Requests from the European Economic Area, Switzerland and the United Kingdom are refused,
  because [Google's terms](https://ai.google.dev/gemini-api/terms) require a paid tier there.
  This uses the country header that Vercel adds; other hosts need their own check.
- Answers given on the device cost nothing and do not count towards any limit.

## Content and structure

The navigation links between the full portfolio and a shareable `/resume` view. The resume view uses the same work history, skills, project links and contact data in a monochrome grid layout over a fixed background, with native scrolling, a PDF download and print styles.

- `utils/constants.ts`: personal details, social links, work history, and project links.
- `utils/project-details.ts`: project narratives, preview images, categories, and source-link availability.
- `utils/hobbies.ts`: games (with an optional personal `note` for each), manga, books, ingredients and side-quest repositories.
- `utils/screen.ts`: watched Star Wars and Marvel titles.
- `utils/tracks.ts`: a short playlist for each game, manga, book series, film and show. `utils/library.ts` groups them, `components/NowPlaying.tsx` plays them and `components/music/Library.tsx` is the track list.
- `components/guide/`: the bot and its chat window. `utils/answers.ts` and `utils/matcher.worker.ts` answer on the device; `utils/chat-prompt.ts` builds what Gemini knows from the files above.
- `utils/game.ts`: achievement names and messages. Each is announced once per browser.
- `utils/doomsday.ts`: the Avengers: Doomsday countdown and when it disappears (`components/offclock/DoomsdayClock.tsx`). `utils/doomsday-time.ts` keeps it in step with Marvel's live video, using `app/api/time` to correct a wrong device clock.
- `utils/skill-groups.ts`: complete categorized skills; existing icon definitions are shared from `utils/constants.ts`.
- `app/page.tsx`: hero, character sheet, inventory, quests, off the clock, experience, and contact.
- `app/resume/page.tsx`: simplified professional overview for recruiters.
- `app/work/[slug]/page.tsx`: statically generated project pages.
- `app/globals.css`: shared design tokens, light/dark themes and project page styles.
- `app/header.css`: the portfolio and resume navigation bars.
- `app/resume.css`: the resume grid, sprites and print styles.
- `app/game.css`: styles and animations for the save-file design, the player and the track list.
- `app/chat.css`: the guide bot.
- `app/opengraph-image.tsx`: generated PNG for social sharing.
- `public/projects/`: project screenshots and image provenance notes.
- `public/resume.pdf`: the owner's existing resume.

## Opening screen

A Press Start intro plays once per session: boot screen, campfire, manga page, then an optional arc reactor. Returning visitors (within 30 days) get a short silent version. It is server-rendered, so the page never flashes before it.

- `/?intro=replay` plays it again; add `&at=camp`, `&at=manga` or `&at=reactor` to jump to a scene.
- `/?intro=off` skips it.
- `/intro-lab` is a private page to audition each sound.
- Set `ARC_REACTOR = false` in `utils/intro-config.ts` to drop the reactor scene. Timings and volumes live in the same file.
- Sound credits: `public/projects/SOURCES.md`.

## Project previews

Project screenshots come from the owner's repositories and public websites. Reverse ATS uses an original illustration labelled as a concept.

Reverse ATS links to the public `ats-reverse` repository. Projects without a public demo do not display a demo button.

To update an image, replace the file in `public/projects/` and edit its entry in `utils/project-details.ts`.

## Accessibility and performance

The intro can be skipped with a tap, and pages make no visitor-location request. Navigation includes a skip link, keyboard focus states, a mobile menu, and theme controls. Experience highlights use native disclosure elements. Lenis smooths page scrolling and same-page section links, while native touch scrolling is preserved. Reduced-motion preferences disable scroll smoothing and transitions.

Project images use Next.js image optimization. The homepage and project pages are prerendered.

MIT © Mohammed Jameel Shahid
