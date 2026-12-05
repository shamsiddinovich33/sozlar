import { REPORT_HIDE_THRESHOLD } from "@/lib/reports";
import "server-only";

import { Visibility, type Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { LIMITS } from "@/lib/limits";
import { summarySelect, toSummary } from "@/lib/queries/sets";
import type { ExploreSearch } from "@/lib/validators/explore";
import type { ExploreSet } from "@/types/sets";
import {
  DEFAULT_DEFINITION_LANGUAGE,
  DEFAULT_TERM_LANGUAGE,
  toSetLanguage,
} from "@/lib/set-languages";

const PAGE_SIZE = 60;

/**
 * Public sets their owners chose to list, matching the search in the title, description or
 * cards. Password-protected and private sets are never included.
 */
export async function getExploreSets(userId: string, search: ExploreSearch): Promise<ExploreSet[]> {
  const q = search.q;
  const contains = (value: string) => ({ contains: value, mode: "insensitive" as const });
  const where: Prisma.SetWhereInput = {
    visibility: Visibility.PUBLIC,
    discoverable: true,
    // Sets several people reported wait for a review outside the list.
    reportCount: { lt: REPORT_HIDE_THRESHOLD },
    ...(search.term && { termLang: search.term }),
    ...(search.def && { definitionLang: search.def }),
    ...(q && {
      OR: [
        { title: contains(q) },
        { description: contains(q) },
        { cards: { some: { OR: [{ term: contains(q) }, { definition: contains(q) }] } } },
      ],
    }),
  };

  const rows = await db.set.findMany({
    where,
    select: {
      ...summarySelect,
      description: true,
      termLang: true,
      definitionLang: true,
      _count: { select: { cards: true, savedBy: true, copies: true } },
    },
    orderBy:
      search.sort === "new"
        ? [{ createdAt: "desc" }]
        : [{ savedBy: { _count: "desc" } }, { copies: { _count: "desc" } }, { updatedAt: "desc" }],
    // Over-fetch: tiny sets are dropped below (Prisma cannot filter on a relation count).
    take: PAGE_SIZE * 2,
  });

  return rows
    .filter((row) => row._count.cards >= LIMITS.minCardsToDiscover)
    .slice(0, PAGE_SIZE)
    .map((row) => ({
      ...toSummary(row, userId),
      description: row.description,
      langs: {
        term: toSetLanguage(row.termLang, DEFAULT_TERM_LANGUAGE),
        definition: toSetLanguage(row.definitionLang, DEFAULT_DEFINITION_LANGUAGE),
      },
      savedCount: row._count.savedBy,
      copyCount: row._count.copies,
    }));
}
