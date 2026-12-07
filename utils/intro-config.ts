// Everything about the opening sequence that is worth tuning lives here.

/**
 * Which scenes play between Press Start and the campfire. For now only the game start (the
 * campfire) plays. The reactor and the manga page are finished and kept: set one to true to
 * bring it back, in the order reactor, manga, campfire.
 */
export const SCENES = { reactor: false, manga: false };

/** How long the campfire holds before the portfolio shows, in milliseconds. */
export const CAMP_HOLD = 3000;

/**
 * When each part begins, in milliseconds after Press Start: the arc reactor lights up,
 * a manga page is drawn over it, the page turns, and the game world (the campfire) shows.
 * The sounds and the pictures both run from these numbers, so changing one moves the other.
 */
export const TIMES = {
  /** The reactor spins up, then floods the screen with light. */
  spin: 700,
  bloom: 2100,
  /** The manga page opens out of the light. */
  manga: 2500,
  /** The page, drawn stroke by stroke, starts this long after the page opens. */
  mangaInk: 500,
  /** The page turns and the campfire shows underneath. */
  turn: 5700,
  turnLength: 600,
  /** A visit without Press Start ends this long after loading completes. */
  quick: 500,
};

/** The longest the loading bar waits for the page to finish, in milliseconds. */
export const LOAD_LIMIT = 6000;
/** The shortest it stays on screen, so that it never looks like a glitch. */
export const LOAD_MINIMUM = { full: 900, quick: 800 };

/** How long a first visit counts as new. After that it shows the short version again. */
export const QUICK_FOR_DAYS = 30;

/**
 * The manga page: each stroke is drawn with a pen. `at` is in seconds after the page starts,
 * `draw` is how long the stroke takes, and `pen` says which kind of nib sounds for it.
 */
export const INK = [
  { id: "frame-1", at: 0, draw: .25, pen: "g" },
  { id: "fire", at: .25, draw: .3, pen: "maru" },
  { id: "frame-2", at: .55, draw: .25, pen: "g" },
  { id: "pad", at: .8, draw: .3, pen: "maru" },
  { id: "frame-3", at: 1.1, draw: .25, pen: "g" },
  { id: "bubble", at: 1.35, draw: .3, pen: "g" },
] as const;

/** Slices of the pen recording that sound like one stroke each: seconds in, and how long. */
export const PEN_SLICES = [
  { at: 14.1, len: 2.1 },
  { at: 19.05, len: 1.4 },
  { at: 31.55, len: 2.05 },
  { at: 10.3, len: 1.3 },
  { at: 11.95, len: 1.4 },
  { at: 17.4, len: 1.1 },
];

/** How loud each sound is, before the overall volume. The pen recording is very quiet. */
export const LEVELS = {
  boot: .55,
  fantasy: .6,
  fire: .75,
  pen: 14,
  flip: .8,
  reactor: 2.6,
  hum: .7,
  master: .8,
};

/** The sentences shown under the loading bar. */
export const TIPS = [
  "Tip: the campfire saves your progress.",
  "Tip: every hobby tab has its own soundtrack.",
  "Tip: try the Konami code somewhere on the page.",
  "Tip: Byte, the little robot, knows the whole site.",
  "Tip: there are 12 achievements to find.",
];
