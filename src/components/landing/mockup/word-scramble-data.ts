/** Words of the hero "Word Scramble" demo (the mockup's Sets tab). */

export type ScrambleWord = { word: string; meaning: string; translation: string };

export const SCRAMBLE_WORDS: readonly ScrambleWord[] = [
  { word: "CHALLENGE", meaning: "A test of skill and determination", translation: "qiyinchilik" },
  {
    word: "RESILIENT",
    meaning: "Able to recover quickly from difficulties",
    translation: "chidamli",
  },
  {
    word: "MOMENTUM",
    meaning: "The force that keeps things moving forward",
    translation: "jadallik",
  },
  { word: "DISCOVER", meaning: "To find something new", translation: "kashf qilmoq" },
];

/** Longest word: tiles are sized so this many fit in one row. */
export const SCRAMBLE_MAX_LETTERS = Math.max(...SCRAMBLE_WORDS.map((w) => w.word.length));

/** Timeline of one word, in milliseconds. */
export const SCRAMBLE_TIMING = {
  /** First assemble on page load: after the mockup's 0.9s entrance plus ~600ms */
  firstStart: 1500,
  /** When coming back to the Sets tab */
  resume: 350,
  /** How long the letters stay scattered before flying together */
  scatter: 700,
  /** Spring flight + per-letter stagger until the word is locked */
  assemble: 1100,
  /** Hold of the finished word before morphing into the next one */
  hold: 2000,
  /** Hold with reduced motion (words simply cross-fade) */
  holdReduced: 2600,
} as const;
