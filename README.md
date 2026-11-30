# Mohammed Jameel Shahid — Portfolio

A personal fullstack engineering portfolio built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4.

The design is a "save file": manga panels, game menus and an original campfire scene, with an ink-on-paper light theme and a night-camp dark theme. It draws on gaming, manga, fantasy books and cooking.

Interactive pieces include the campfire, a keyboard-friendly start menu, a four panel comic, a skills inventory, stacked project quests, a game library, a manga stack, a bookshelf, a cooking pot, achievement toasts and a hidden cheat code. A brief intro cycles the owner's name through English, Arabic and Japanese once per tab session. All motion is built with CSS, canvas and Framer Motion. Illustrations and pixel sprites are original; cover art belongs to its publishers (see `public/projects/SOURCES.md`).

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

## Content and structure

The navigation links between the full portfolio and a shareable `/resume` view. The resume view uses the same work history, skills, project links and contact data in a monochrome grid layout over a fixed background, with native scrolling, a PDF download and print styles.

- `utils/constants.ts`: personal details, social links, work history, and project links.
- `utils/project-details.ts`: project narratives, preview images, categories, and source-link availability.
- `utils/hobbies.ts`: games (with an optional personal `note` for each), manga, books, ingredients and side-quest repositories.
- `utils/game.ts`: achievement names and messages.
- `utils/skill-groups.ts`: complete categorized skills; existing icon definitions are shared from `utils/constants.ts`.
- `app/page.tsx`: hero, character sheet, inventory, quests, off the clock, experience, and contact.
- `app/resume/page.tsx`: simplified professional overview for recruiters.
- `app/work/[slug]/page.tsx`: statically generated project pages.
- `app/globals.css`: shared design tokens, light/dark themes and project page styles.
- `app/header.css`: the portfolio and resume navigation bars.
- `app/resume.css`: the resume grid, sprites and print styles.
- `app/game.css`: styles and animations for the save-file design.
- `app/opengraph-image.tsx`: generated PNG for social sharing.
- `public/projects/`: project screenshots and image provenance notes.
- `public/resume.pdf`: the owner's existing resume.

## Project previews

Project screenshots come from the owner's repositories and public websites. Reverse ATS uses an original illustration labelled as a concept.

Reverse ATS links to the public `ats-reverse` repository. Projects without a public demo do not display a demo button.

To update an image, replace the file in `public/projects/` and edit its entry in `utils/project-details.ts`.

## Accessibility and performance

The intro can be skipped with a tap, and there is no visitor-location request. Navigation includes a skip link, keyboard focus states, a mobile menu, and theme controls. Experience highlights use native disclosure elements. Lenis smooths page scrolling and same-page section links, while native touch scrolling is preserved. Reduced-motion preferences disable scroll smoothing and transitions.

Project images use Next.js image optimization. The homepage and project pages are prerendered.

MIT © Mohammed Jameel Shahid
