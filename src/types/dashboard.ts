import type { ContinueSet } from "@/types/sets";

/** A set with the user's progress (mastered cards and overall percent). */
export type ProgressSet = ContinueSet;

export type TodayStudy = {
  set: ProgressSet;
  /** Cards not mastered yet */
  toLearn: number;
  /** Cards whose spaced-repetition review is due */
  dueCount: number;
  /** Cards of this set answered today */
  practicedToday: number;
};

export type DashboardData = {
  streak: number;
  /** Distinct cards answered today, all sets */
  practicedToday: number;
  dailyGoal: number;
  today: TodayStudy | null;
  continueSets: ProgressSet[];
  recentSets: ProgressSet[];
  /** The user has no sets of their own and has studied none */
  isEmpty: boolean;
};
