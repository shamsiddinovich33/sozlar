"use server";

import { ACTION_ERRORS, ActionError, requireUserId, runAction } from "@/lib/action";
import { getAppUrl } from "@/lib/app-url";
import { db } from "@/lib/db";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { contactEmail } from "@/lib/legal";
import { getSetAccess } from "@/lib/queries/set-view";
import { reportLimiter } from "@/lib/rate-limit";
import { reportSetSchema } from "@/lib/validators/set";
import type { ActionResult } from "@/types/actions";

/**
 * Reports someone else's set the user can open. One report per user and set (sending again
 * updates it); new reports raise the set's report count and notify CONTACT_EMAIL.
 */
export async function reportSet(input: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    const { setId, reason, details } = reportSetSchema.parse(input);
    const { decision, set } = await getSetAccess(setId, userId);
    if (!set || decision !== "allow") throw new ActionError(ACTION_ERRORS.notFound);
    if (set.ownerId === userId) throw new ActionError("errors.reportOwnSet");
    const { success } = await reportLimiter.limit(userId);
    if (!success) throw new ActionError("errors.tooManyAttempts");

    const isNew = await db.$transaction(async (tx) => {
      const existing = await tx.setReport.findUnique({
        where: { setId_reporterId: { setId, reporterId: userId } },
        select: { id: true },
      });
      if (existing) {
        await tx.setReport.update({
          where: { id: existing.id },
          data: { reason, details: details || null, resolvedAt: null },
        });
        return false;
      }
      await tx.setReport.create({
        data: { setId, reporterId: userId, reason, details: details || null },
      });
      await tx.set.update({ where: { id: setId }, data: { reportCount: { increment: 1 } } });
      return true;
    });

    const to = contactEmail();
    if (isNew && to && isEmailConfigured()) {
      try {
        const link = `${await getAppUrl()}/sets/${setId}`;
        const text = [
          "New report on a Lingrow set.",
          `Set: ${link}`,
          `Reason: ${reason}`,
          details ? `Details: ${details}` : null,
        ]
          .filter(Boolean)
          .join("\n");
        await sendEmail({
          to,
          subject: `Lingrow: set reported (${reason})`,
          text,
          html: `<pre style="font-family:Arial,sans-serif;white-space:pre-wrap">${text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)}</pre>`,
        });
      } catch (error) {
        console.error("Report notification failed", error);
      }
    }
    return null;
  });
}
