"use server";

import { revalidatePath } from "next/cache";

import { ACTION_ERRORS, ActionError, requireUserId, runAction } from "@/lib/action";
import { db } from "@/lib/db";
import { LIMITS } from "@/lib/limits";
import { getSetAccess } from "@/lib/queries/set-view";
import { setCopyLimiter } from "@/lib/rate-limit";
import { canCopySet, canSaveSet } from "@/lib/set-access";
import { savedSetSchema, setIdSchema } from "@/lib/validators/set";
import type { ActionResult } from "@/types/actions";

const COPY_SUFFIX = " (nusxa)";

/** Adds someone else's set to the user's "Saqlanganlar", or removes it. */
export async function setSaved(input: unknown): Promise<ActionResult<{ saved: boolean }>> {
  return runAction(async () => {
    const userId = await requireUserId();
    const { setId, saved } = savedSetSchema.parse(input);

    if (!saved) {
      // Removing needs no access check: the user may drop a set they can no longer open.
      await db.savedSet.deleteMany({ where: { userId, setId } });
    } else {
      const { decision, set } = await getSetAccess(setId, userId);
      if (!set || !canSaveSet(set, userId, decision)) {
        throw new ActionError(ACTION_ERRORS.notFound);
      }
      await db.savedSet.upsert({
        where: { userId_setId: { userId, setId } },
        create: { userId, setId },
        update: {},
      });
    }
    revalidatePath("/library");
    return { saved };
  });
}

/**
 * Copies a set with all its cards into the user's library as a private set and returns the new
 * set's id. The copy is independent: later edits on either side do not affect the other.
 */
export async function copySet(setId: unknown): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const userId = await requireUserId();
    const id = setIdSchema.parse(setId);

    const { decision, set: access } = await getSetAccess(id, userId);
    if (!access || decision === "not_found") throw new ActionError(ACTION_ERRORS.notFound);
    if (!canCopySet(access, userId, decision)) {
      throw new ActionError("errors.copyNotAllowed");
    }

    const { success } = await setCopyLimiter.limit(userId);
    if (!success) throw new ActionError("errors.tooManyCopies");

    const source = await db.set.findUnique({
      where: { id },
      select: {
        title: true,
        description: true,
        ownerId: true,
        termLang: true,
        definitionLang: true,
        cards: {
          orderBy: [{ position: "asc" }, { createdAt: "asc" }],
          take: LIMITS.cardsPerSet,
          select: { term: true, definition: true },
        },
      },
    });
    if (!source) throw new ActionError(ACTION_ERRORS.notFound);

    // Your own duplicate gets a suffix so the two are easy to tell apart.
    const title =
      source.ownerId === userId
        ? `${source.title.slice(0, LIMITS.titleMax - COPY_SUFFIX.length)}${COPY_SUFFIX}`
        : source.title;

    const copy = await db.set.create({
      data: {
        ownerId: userId,
        title,
        description: source.description,
        termLang: source.termLang,
        definitionLang: source.definitionLang,
        visibility: "PRIVATE",
        copiedFromId: id,
        cards: {
          createMany: {
            data: source.cards.map((c, position) => ({ ...c, position })),
          },
        },
      },
      select: { id: true },
    });
    revalidatePath("/library");
    revalidatePath("/dashboard");
    return { id: copy.id };
  });
}
