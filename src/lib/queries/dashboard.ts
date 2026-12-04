import "server-only";

import { summarizeProgress } from "@/lib/learning";
import { DAILY_GOAL_DEFAULT } from "@/lib/daily-goal";
import { addDays, dayStartInstant, toDayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { getContinueSets, getRecentSets } from "@/lib/queries/sets";
import { currentStreak, dailyAnswerTotals } from "@/lib/stats";
import type { DashboardData, ProgressSet } from "@/types/dashboard";
import type { SetSummary } from "@/types/sets";

const CONTINUE_COUNT = 3;
const RECENT_COUNT = 6;
/** Enough history for a long streak. */
const STREAK_LOOKBACK_DAYS = 400;

/** Adds the user's progress to set summaries. */
async function withProgress(userId: string, sets: SetSummary[]): Promise<ProgressSet[]> {
  if (sets.length === 0) return [];
  const rows = await db.cardProgress.findMany({
    where: { userId, card: { setId: { in: sets.map((s) => s.id) } } },
    select: { box: true, streak: true, mastery: true, card: { select: { setId: true } } },
  });
  const bySet = Map.groupBy(rows, (r) => r.card.setId);
  return sets.map((set) => {
    const { mastered, percent } = summarizeProgress(bySet.get(set.id) ?? [], set.cardCount);
    return { ...set, masteredCount: mastered, progressPercent: percent };
  });
}

/** Everything the home page shows, from the user's real sets, progress and sessions. */
export async function getDashboardData(userId: string, now = new Date()): Promise<DashboardData> {
  const todayKey = toDayKey(now);
  const todayStart = dayStartInstant(todayKey);
  const since = dayStartInstant(addDays(todayKey, -STREAK_LOOKBACK_DAYS));

  const [continueAll, recent, sessions, practicedToday, user] = await Promise.all([
    getContinueSets(userId),
    getRecentSets(userId, RECENT_COUNT),
    db.studySession.findMany({
      where: { userId, startedAt: { gte: since } },
      select: { startedAt: true, correct: true, wrong: true },
    }),
    db.cardProgress.count({ where: { userId, lastSeenAt: { gte: todayStart } } }),
    db.user.findUnique({ where: { id: userId }, select: { dailyGoal: true } }),
  ]);
  const recentSets = await withProgress(userId, recent);
  const streak = currentStreak(new Set(dailyAnswerTotals(sessions).keys()), todayKey);

  // Today's study: the most recent unfinished set, else the newest set with cards.
  const unfinished = continueAll.filter((s) => s.cardCount > 0 && s.progressPercent < 100);
  const todaySet =
    unfinished[0] ?? recentSets.find((s) => s.cardCount > 0 && s.progressPercent < 100) ?? null;

  let today: DashboardData["today"] = null;
  if (todaySet) {
    const [dueCount, practicedInSet] = await Promise.all([
      db.cardProgress.count({
        where: { userId, card: { setId: todaySet.id }, nextDueAt: { lte: now } },
      }),
      db.cardProgress.count({
        where: { userId, card: { setId: todaySet.id }, lastSeenAt: { gte: todayStart } },
      }),
    ]);
    today = {
      set: todaySet,
      toLearn: Math.max(0, todaySet.cardCount - todaySet.masteredCount),
      dueCount,
      practicedToday: practicedInSet,
    };
  }

  return {
    streak,
    practicedToday,
    dailyGoal: user?.dailyGoal ?? DAILY_GOAL_DEFAULT,
    today,
    continueSets: unfinished.filter((s) => s.id !== todaySet?.id).slice(0, CONTINUE_COUNT),
    recentSets,
    isEmpty: recent.length === 0 && continueAll.length === 0,
  };
}
