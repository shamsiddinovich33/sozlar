/**
 * Demo content of the landing-page app mockups. Nothing here is real user data.
 */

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
