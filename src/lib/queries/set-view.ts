import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import type { Mastery, Visibility } from "@prisma/client";

import { db } from "@/lib/db";
import { getAuthSecret } from "@/lib/secret";
import { isSharedWithUserGroup } from "@/lib/queries/visibility";
import { canCopySet, canSaveSet, decideSetAccess } from "@/lib/set-access";
import { unlockCookieName, verifyUnlockToken } from "@/lib/unlock-token";
import type { SetOwner } from "@/types/sets";
import {
  DEFAULT_DEFINITION_LANGUAGE,
  DEFAULT_TERM_LANGUAGE,
  toSetLanguage,
  type SetLanguages,
} from "@/lib/set-languages";

export type ViewerCard = {
  id: string;
  term: string;
  definition: string;
  mastery: Mastery;
  wrongCount: number;
  starred: boolean;
};

export type ViewerSet = {
  id: string;
  title: string;
  description: string | null;
  visibility: Visibility;
  owner: SetOwner;
  isOwner: boolean;
  /** Owner's setting: others may copy a password-protected or group-shared set */
  allowCopy: boolean;
  /** The viewer may keep this set in "Saqlanganlar" */
  canSave: boolean;
  /** The viewer already saved it */
  saved: boolean;
  /** The viewer may copy it into their own library */
  canCopy: boolean;
  /** Where this set was copied from, when the viewer may know about that set */
  copiedFrom: { id: string; title: string; ownerName: string | null } | null;
  langs: SetLanguages;
  cards: ViewerCard[];
};

export type SetViewResult =
  | { status: "ok"; set: ViewerSet }
  | { status: "needs_password"; set: { id: string; title: string; owner: SetOwner } }
  | { status: "not_found" };

/** Access check shared by pages and actions; reads the password-unlock cookie. */
export async function getSetAccess(setId: string, userId: string) {
  const set = await db.set.findUnique({
    where: { id: setId },
    select: { id: true, ownerId: true, visibility: true, allowCopy: true },
  });
  if (!set) return { decision: "not_found" as const, set: null };
  if (set.ownerId === userId || set.visibility === "PUBLIC") {
    return { decision: decideSetAccess(set, userId, false), set };
  }
  const sharedViaGroup = await isSharedWithUserGroup(setId, userId);
  let unlocked = false;
  if (!sharedViaGroup && set.visibility === "PASSWORD") {
    const token = (await cookies()).get(unlockCookieName(setId))?.value;
    unlocked = verifyUnlockToken(getAuthSecret(), token, setId, userId);
  }
  return { decision: decideSetAccess(set, userId, unlocked, sharedViaGroup), set };
}

/** Loads a set with the viewer's progress and favorites, if the viewer may see it. */
export const getSetForViewer = cache(
  async (setId: string, userId: string): Promise<SetViewResult> => {
    const { decision, set: access } = await getSetAccess(setId, userId);
    if (decision === "not_found" || !access) return { status: "not_found" };

    const set = await db.set.findUnique({
      where: { id: setId },
      select: {
        id: true,
        title: true,
        description: true,
        visibility: true,
        ownerId: true,
        allowCopy: true,
        termLang: true,
        definitionLang: true,
        owner: { select: { name: true, username: true, image: true } },
        savedBy: { where: { userId }, select: { userId: true } },
        copiedFrom: {
          select: {
            id: true,
            title: true,
            visibility: true,
            ownerId: true,
            owner: { select: { name: true, username: true } },
          },
        },
      },
    });
    if (!set) return { status: "not_found" };
    // Never reveal the title of someone else's private source set.
    const source =
      set.copiedFrom &&
      (set.copiedFrom.visibility !== "PRIVATE" || set.copiedFrom.ownerId === userId)
        ? set.copiedFrom
        : null;
    if (decision === "needs_password") {
      return { status: "needs_password", set: { id: set.id, title: set.title, owner: set.owner } };
    }

    const cards = await db.card.findMany({
      where: { setId },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        term: true,
        definition: true,
        progress: { where: { userId }, select: { mastery: true, wrongCount: true } },
        favorites: { where: { userId }, select: { userId: true } },
      },
    });

    return {
      status: "ok",
      set: {
        id: set.id,
        title: set.title,
        description: set.description,
        visibility: set.visibility,
        owner: set.owner,
        isOwner: set.ownerId === userId,
        allowCopy: set.allowCopy,
        canSave: canSaveSet(access, userId, decision),
        saved: set.savedBy.length > 0,
        canCopy: canCopySet(access, userId, decision),
        langs: {
          term: toSetLanguage(set.termLang, DEFAULT_TERM_LANGUAGE),
          definition: toSetLanguage(set.definitionLang, DEFAULT_DEFINITION_LANGUAGE),
        },
        copiedFrom: source && {
          id: source.id,
          title: source.title,
          ownerName: source.owner.username ?? source.owner.name,
        },
        cards: cards.map((c) => ({
          id: c.id,
          term: c.term,
          definition: c.definition,
          mastery: c.progress[0]?.mastery ?? "NEW",
          wrongCount: c.progress[0]?.wrongCount ?? 0,
          starred: c.favorites.length > 0,
        })),
      },
    };
  },
);
