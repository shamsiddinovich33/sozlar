import "server-only";

import { ZodError } from "zod";

import { translate } from "@/i18n/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ActionResult } from "@/types/actions";

/** An error whose message (a message key, see `msg`) is safe to show to the user. */
export class ActionError extends Error {}

/** Message keys (see src/messages); turned into text in the viewer's language. */
export const ACTION_ERRORS = {
  unauthenticated: "errors.unauthenticated",
  notFound: "errors.setNotFound",
  invalid: "errors.invalid",
  generic: "errors.generic",
} as const;

/**
 * The signed-in user's id for a server action. Suspended (or deleted) accounts are refused
 * even while an old session cookie is still valid.
 */
export async function requireUserId(): Promise<string> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new ActionError(ACTION_ERRORS.unauthenticated);
  const user = await db.user.findUnique({ where: { id }, select: { suspendedAt: true } });
  if (!user || user.suspendedAt) throw new ActionError(ACTION_ERRORS.unauthenticated);
  return id;
}

/** Runs an action body and converts thrown errors into a typed result. */
export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    if (error instanceof ActionError) return { ok: false, error: await translate(error.message) };
    if (error instanceof ZodError) {
      return {
        ok: false,
        error: await translate(error.issues[0]?.message ?? ACTION_ERRORS.invalid),
      };
    }
    console.error(error);
    return { ok: false, error: await translate(ACTION_ERRORS.generic) };
  }
}
