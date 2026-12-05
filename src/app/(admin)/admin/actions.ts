"use server";

import { revalidatePath } from "next/cache";

import { ActionError, ACTION_ERRORS, runAction } from "@/lib/action";
import { auditEntry, requireAdminAction } from "@/lib/admin";
import { isAdminAccount, parseAdminEmails } from "@/lib/admin-rules";
import { signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOtherDeviceSessions } from "@/lib/device-sessions";
import { moderateSetSchema, suspendUserSchema } from "@/lib/validators/admin";
import type { ActionResult } from "@/types/actions";

/**
 * Handles the open reports of a set: dismiss them, hide the set from Explore, make it private
 * or delete it. The change and its audit entry are written together.
 */
export async function moderateSet(input: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const adminId = await requireAdminAction();
    const { setId, action } = moderateSetSchema.parse(input);
    const set = await db.set.findUnique({ where: { id: setId }, select: { title: true } });
    if (!set) throw new ActionError(ACTION_ERRORS.notFound);
    const now = new Date();

    await db.$transaction(async (tx) => {
      if (action === "delete") {
        await tx.set.delete({ where: { id: setId } });
      } else {
        await tx.setReport.updateMany({
          where: { setId, resolvedAt: null },
          data: { resolvedAt: now },
        });
        await tx.set.update({
          where: { id: setId },
          data: {
            reportCount: 0,
            ...(action === "hide" && { discoverable: false }),
            ...(action === "private" && {
              visibility: "PRIVATE",
              passwordHash: null,
              discoverable: false,
            }),
          },
        });
      }
      await tx.adminAuditLog.create({
        data: auditEntry(adminId, `set.${action}`, { type: "set", id: setId }, set.title),
      });
    });

    revalidatePath("/admin", "layout");
    revalidatePath("/explore");
    return null;
  });
}

/**
 * Suspends or restores an account. Suspending signs out every device; admins (including
 * yourself) cannot be suspended from the panel.
 */
export async function setUserSuspended(input: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const adminId = await requireAdminAction();
    const { userId, suspended } = suspendUserSchema.parse(input);
    if (userId === adminId) throw new ActionError("errors.adminSelf");
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { email: true, emailVerified: true, suspendedAt: true },
    });
    if (!user) throw new ActionError("errors.userNotFound");
    if (isAdminAccount(user, parseAdminEmails(process.env.ADMIN_EMAILS))) {
      throw new ActionError("errors.adminProtected");
    }

    await db.$transaction([
      db.user.update({
        where: { id: userId },
        data: { suspendedAt: suspended ? new Date() : null },
      }),
      db.adminAuditLog.create({
        data: auditEntry(
          adminId,
          suspended ? "user.suspend" : "user.restore",
          { type: "user", id: userId },
          user.email,
        ),
      }),
    ]);
    if (suspended) await endOtherDeviceSessions(userId, undefined);

    revalidatePath("/admin", "layout");
    return null;
  });
}

/** Signs out without a server redirect; the button reloads on the current host. */
export async function adminSignOutAction(): Promise<void> {
  await signOut({ redirect: false });
}
