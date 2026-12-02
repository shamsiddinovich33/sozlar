/** Words orbiting the hero's vocabulary cloud (decorative; also listed for screen readers). */

export type CloudWord = { word: string; translation: string };

export const CLOUD_WORDS: readonly CloudWord[] = [
  { word: "Challenge", translation: "qiyinchilik" },
  { word: "Resilient", translation: "chidamli" },
  { word: "Habit", translation: "odat" },
  { word: "Focus", translation: "diqqat" },
  { word: "Growth", translation: "o'sish" },
  { word: "Fluent", translation: "ravon" },
  { word: "Discover", translation: "kashf qilmoq" },
  { word: "Momentum", translation: "jadallik" },
  { word: "Achieve", translation: "erishmoq" },
  { word: "Confident", translation: "ishonchli" },
];

/** Words shown on phones. */
export const CLOUD_MOBILE_COUNT = 8;

/** Largest orbit radius (px) per screen size; it also shrinks to fit the column. */
export const CLOUD_RADIUS = { mobile: 120, tablet: 160, desktop: 230 } as const;

/** Seconds for one full turn of the cloud. */
export const CLOUD_TURN_SECONDS = 30;

/** At most this many translation tags show at once. */
export const CLOUD_MAX_TAGS = 3;
