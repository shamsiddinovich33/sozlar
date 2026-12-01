/**
 * Demo content of the statistics-section mockup ("Take charge of your learning").
 * The progress curves per period come from PERIOD_STATS in mockup-data.ts.
 */

export type RecentWord = { word: string; translation: { uz: string; ru: string; en: string } };

/** "Recently mastered" feed, newest first; it cycles while the section is on screen. */
export const RECENT_WORDS: readonly RecentWord[] = [
  { word: "achieve", translation: { uz: "erishmoq", ru: "достигать", en: "to reach a goal" } },
  { word: "confident", translation: { uz: "ishonchli", ru: "уверенный", en: "sure of yourself" } },
  { word: "knowledge", translation: { uz: "bilim", ru: "знание", en: "what you know" } },
  { word: "improve", translation: { uz: "yaxshilamoq", ru: "улучшать", en: "to make better" } },
  { word: "curious", translation: { uz: "qiziquvchan", ru: "любопытный", en: "wanting to know" } },
  { word: "remember", translation: { uz: "eslamoq", ru: "помнить", en: "to keep in mind" } },
  { word: "journey", translation: { uz: "sayohat", ru: "путешествие", en: "a long trip" } },
  { word: "effort", translation: { uz: "harakat", ru: "усилие", en: "hard work" } },
  { word: "brave", translation: { uz: "jasur", ru: "смелый", en: "not afraid" } },
  { word: "goal", translation: { uz: "maqsad", ru: "цель", en: "what you aim for" } },
  { word: "habit", translation: { uz: "odat", ru: "привычка", en: "something done often" } },
  { word: "success", translation: { uz: "muvaffaqiyat", ru: "успех", en: "reaching your goal" } },
];

/** How many feed rows are visible. */
export const RECENT_VISIBLE = 3;

/** Milliseconds between "live" updates (a new mastered word). */
export const LIVE_TICK_MS = 3500;

/** Demo sets with their mastered share (percent). Set titles are content, not translated. */
export const DEMO_SETS: readonly { title: string; words: number; percent: number }[] = [
  { title: "IELTS Vocabulary", words: 120, percent: 72 },
  { title: "Daily English", words: 80, percent: 45 },
  { title: "Business Terms", words: 45, percent: 90 },
  { title: "Travel Phrases", words: 60, percent: 28 },
];
