/**
 * Demo content of the landing-page app mockups. Nothing here is real user data.
 */

export type MockupWord = {
  word: string;
  ipa: string;
  /** Translation shown on the back of the card, per interface language */
  translation: { uz: string; ru: string; en: string };
};

export const DEMO_WORDS: readonly MockupWord[] = [
  {
    word: "opportunity",
    ipa: "/ˌɒpəˈtjuːnəti/",
    translation: { uz: "imkoniyat", ru: "возможность", en: "a good chance" },
  },
  {
    word: "achieve",
    ipa: "/əˈtʃiːv/",
    translation: { uz: "erishmoq", ru: "достигать", en: "to reach a goal" },
  },
  {
    word: "improve",
    ipa: "/ɪmˈpruːv/",
    translation: { uz: "yaxshilamoq", ru: "улучшать", en: "to make better" },
  },
  {
    word: "challenge",
    ipa: "/ˈtʃælɪndʒ/",
    translation: { uz: "qiyinchilik", ru: "трудность", en: "a hard task" },
  },
  {
    word: "confident",
    ipa: "/ˈkɒnfɪdənt/",
    translation: { uz: "ishonchli", ru: "уверенный", en: "sure of yourself" },
  },
  {
    word: "knowledge",
    ipa: "/ˈnɒlɪdʒ/",
    translation: { uz: "bilim", ru: "знание", en: "what you know" },
  },
  {
    word: "progress",
    ipa: "/ˈprəʊɡres/",
    translation: { uz: "rivojlanish", ru: "прогресс", en: "moving forward" },
  },
  {
    word: "remember",
    ipa: "/rɪˈmembə/",
    translation: { uz: "eslamoq", ru: "помнить", en: "to keep in mind" },
  },
  {
    word: "practice",
    ipa: "/ˈpræktɪs/",
    translation: { uz: "mashq qilmoq", ru: "практиковаться", en: "to train often" },
  },
  {
    word: "success",
    ipa: "/səkˈses/",
    translation: { uz: "muvaffaqiyat", ru: "успех", en: "reaching your goal" },
  },
];

export type StatsPeriod = "7" | "30" | "90";
export const STATS_PERIODS: readonly StatsPeriod[] = ["7", "30", "90"];

export type PeriodStats = {
  sets: number;
  mastered: number;
  streak: number;
  /** Progress in percent, oldest first; each point is `stepDays` apart and the last is today */
  points: readonly number[];
  stepDays: number;
};

export const PERIOD_STATS: Record<StatsPeriod, PeriodStats> = {
  "7": { sets: 5, mastered: 186, streak: 7, points: [58, 61, 60, 66, 70, 74, 78], stepDays: 1 },
  "30": {
    sets: 12,
    mastered: 824,
    streak: 24,
    points: [46, 48, 53, 54, 55, 62, 60, 63, 68, 82, 72, 70],
    stepDays: 3,
  },
  "90": {
    sets: 27,
    mastered: 2140,
    streak: 61,
    points: [18, 24, 29, 33, 38, 41, 47, 52, 58, 64, 71, 76, 79],
    stepDays: 7,
  },
};

/** The compact (hero) Statistics tab: answers per weekday, Monday first. */
export const WEEKLY_ANSWERS: readonly number[] = [42, 65, 38, 80, 56, 92, 70];

export const DEFAULT_STATS = { sets: 12, mastered: 824, streak: 24 } as const;

/** Seconds between automatic flashcard changes in the hero mockup. */
export const AUTOPLAY_MS = 4000;
