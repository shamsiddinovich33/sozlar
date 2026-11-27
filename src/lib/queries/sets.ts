import "server-only";

import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { setVisibleTo } from "@/lib/queries/visibility";
import { summarizeProgress } from "@/lib/learning";
import type { LibrarySearch } from "@/lib/validators/library";
import type { ContinueSet, SetSummary } from "@/types/sets";

export const summarySelect = {
  id: true,
  title: true,
  visibility: true,
  ownerId: true,
  updatedAt: true,
  owner: { select: { name: true, username: true, image: true } },
  _count: { select: { cards: true } },
} satisfies Prisma.SetSelect;

export type SummaryRow = Prisma.SetGetPayload<{ select: typeof summarySelect }>;

export function toSummary(row: SummaryRow, userId: string, lastStudiedAt?: Date): SetSummary {
  const isOwner = row.ownerId === userId;
  const candidates = [lastStudiedAt, isOwner ? row.updatedAt : undefined].filter(
    (d): d is Date => d instanceof Date,
  );
  return {
    id: row.id,
    title: row.title,
    visibility: row.visibility,
    cardCount: row._count.cards,
    owner: row.owner,
    isOwner,
    activityAt: new Date(Math.max(...candidates.map((d) => d.getTime()), 0)),
  };
}

/** Sets the user may currently see: their own, or anyone's non-private set. */
function visibleTo(userId: string): Prisma.SetWhereInput {
  return setVisibleTo(userId);
}

/** Most recent study time per set for this user, newest first. */
async function getLastStudied(userId: string, take: number): Promise<Map<string, Date>> {
  const rows = await db.studySession.groupBy({
    by: ["setId"],
    where: { userId },
    _max: { startedAt: true },
    orderBy: { _max: { startedAt: "desc" } },
    take,
  });
  const map = new Map<string, Date>();
  for (const row of rows) if (row._max.startedAt) map.set(row.setId, row._max.startedAt);
  return map;
}

/** Recently studied sets with the user's progress (mastered words and overall percent). */
export async function getContinueSets(userId: string, take = 8): Promise<ContinueSet[]> {
  const lastStudied = await getLastStudied(userId, take);
  const ids = [...lastStudied.keys()];
  if (ids.length === 0) return [];

  const [rows, progressRows] = await Promise.all([
    db.set.findMany({ where: { id: { in: ids }, ...visibleTo(userId) }, select: summarySelect }),
    db.cardProgress.findMany({
      where: { userId, card: { setId: { in: ids } } },
      select: { box: true, streak: true, mastery: true, card: { select: { setId: true } } },
    }),
  ]);
  const bySet = Map.groupBy(progressRows, (r) => r.card.setId);

  return rows
    .map((row) => {
      const summary = toSummary(row, userId, lastStudied.get(row.id));
      const { mastered, percent } = summarizeProgress(bySet.get(row.id) ?? [], summary.cardCount);
      return { ...summary, masteredCount: mastered, progressPercent: percent };
    })
    .sort((a, b) => b.activityAt.getTime() - a.activityAt.getTime());
}

/** The user's own sets and sets they studied, by most recent activity. */
export async function getRecentSets(userId: string, take = 10): Promise<SetSummary[]> {
  const lastStudied = await getLastStudied(userId, take);
  const rows = await db.set.findMany({
    where: {
      OR: [{ ownerId: userId }, { id: { in: [...lastStudied.keys()] }, ...visibleTo(userId) }],
    },
    select: summarySelect,
    orderBy: { updatedAt: "desc" },
    take: take * 2,
  });

  return rows
    .map((row) => toSummary(row, userId, lastStudied.get(row.id)))
    .sort((a, b) => b.activityAt.getTime() - a.activityAt.getTime())
    .slice(0, take);
}

/** The user's own sets, optionally filtered by title and sorted. */
export async function getLibrarySets(userId: string, search: LibrarySearch): Promise<SetSummary[]> {
  if (search.tab === "saved") return getSavedSets(userId, search);
  const rows = await db.set.findMany({
    where: {
      ownerId: userId,
      ...(search.q && { title: { contains: search.q, mode: "insensitive" } }),
    },
    select: summarySelect,
    orderBy: search.sort === "az" ? { title: "asc" } : { updatedAt: "desc" },
    take: 200,
  });
  return rows.map((row) => toSummary(row, userId));
}

/** Other people's sets the user saved and can still see, newest saved first (or A–Z). */
async function getSavedSets(userId: string, search: LibrarySearch): Promise<SetSummary[]> {
  const rows = await db.savedSet.findMany({
    where: {
      userId,
      set: {
        ...visibleTo(userId),
        ...(search.q && { title: { contains: search.q, mode: "insensitive" } }),
      },
    },
    select: { createdAt: true, set: { select: summarySelect } },
    orderBy: search.sort === "az" ? { set: { title: "asc" } } : { createdAt: "desc" },
    take: 200,
  });
  return rows.map((row) => toSummary(row.set, userId, row.createdAt));
}
