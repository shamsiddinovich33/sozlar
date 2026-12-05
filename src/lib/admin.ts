import "server-only";

import { notFound } from "next/navigation";

import { ActionError, ACTION_ERRORS } from "@/lib/action";
import { isAdminAccount, parseAdminEmails } from "@/lib/admin-rules";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * The signed-in user's id when they are an admin, else null. Always read from the database
 * (never trusted from the session token), so removing someone from ADMIN_EMAILS or suspending
 * them takes effect on the next request.
 */
export async function getAdminId(): Promise<string | null> {
  const id = (await auth())?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({
    where: { id },
    select: { email: true, emailVerified: true, suspendedAt: true },
  });
  return isAdminAccount(user, parseAdminEmails(process.env.ADMIN_EMAILS)) ? id : null;
}

/** For admin pages: non-admins get a plain 404, so the panel's existence is not revealed. */
export async function requireAdminPage(): Promise<string> {
  const id = await getAdminId();
  if (!id) notFound();
  return id;
}

/** For admin server actions. */
export async function requireAdminAction(): Promise<string> {
  const id = await getAdminId();
  if (!id) throw new ActionError(ACTION_ERRORS.notFound);
  return id;
}

/** Records an admin action; called inside the same transaction as the change. */
export function auditEntry(
  adminId: string,
  action: string,
  target: { type: string; id: string },
  details?: string,
) {
  return {
    adminId,
    action,
    targetType: target.type,
    targetId: target.id,
    details: details?.slice(0, 500) ?? null,
  };
}
