import "server-only";

import { getLocale, getTranslations } from "next-intl/server";

import { getAppUrl } from "@/lib/app-url";
import { db } from "@/lib/db";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { passwordResetEmail as buttonEmail } from "@/lib/emails/password-reset";
import { isLocale } from "@/i18n/config";
import { generateResetToken } from "@/lib/password-reset";

/** A confirmation link works for 24 hours. */
export const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Whether the app asks people to confirm their email: when email can be sent, and always in
 * development (the link is printed to the server log).
 */
export function isEmailVerificationEnabled(): boolean {
  return isEmailConfigured() || process.env.NODE_ENV !== "production";
}

/**
 * Sends a fresh confirmation link for the user's current email (older links stop working).
 * Sending errors are logged, not thrown: the account works either way.
 */
export async function sendVerificationEmail(user: {
  id: string;
  email: string;
  name: string | null;
  locale: string | null;
}): Promise<boolean> {
  if (!isEmailVerificationEnabled()) return false;
  const { token, tokenHash } = generateResetToken();
  await db.$transaction([
    db.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
    db.emailVerificationToken.create({
      data: {
        userId: user.id,
        email: user.email,
        tokenHash,
        expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
      },
    }),
  ]);

  const link = `${await getAppUrl()}/verify-email/${token}`;
  try {
    const locale = isLocale(user.locale) ? user.locale : await getLocale();
    const t = await getTranslations({ locale, namespace: "email" });
    const copy = {
      lang: locale,
      subject: t("verifySubject"),
      greeting: user.name ? t("greetingName", { name: user.name }) : t("greeting"),
      introText: t("verifyIntroText"),
      introHtml: t("verifyIntroHtml"),
      button: t("verifyButton"),
      validity: t("verifyValidity"),
      ignore: t("verifyIgnore"),
    };
    await sendEmail({ to: user.email, ...buttonEmail({ link, copy }) });
    return true;
  } catch (error) {
    console.error("Verification email failed", error);
    return false;
  }
}

export type VerifyResult = "verified" | "already" | "invalid";

/** Confirms the email a link was sent to, if the link is unused, fresh and still matches. */
export async function confirmEmailToken(
  tokenHash: string,
  now = new Date(),
): Promise<VerifyResult> {
  return db.$transaction(async (tx) => {
    const row = await tx.emailVerificationToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        email: true,
        expiresAt: true,
        usedAt: true,
        user: { select: { email: true, emailVerified: true } },
      },
    });
    if (!row || row.user.email !== row.email) return "invalid";
    if (row.usedAt) return row.user.emailVerified ? "already" : "invalid";
    if (row.expiresAt.getTime() <= now.getTime()) return "invalid";
    const claimed = await tx.emailVerificationToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: now },
    });
    if (claimed.count === 0) return row.user.emailVerified ? "already" : "invalid";
    await tx.user.update({ where: { id: row.userId }, data: { emailVerified: now } });
    return "verified";
  });
}
