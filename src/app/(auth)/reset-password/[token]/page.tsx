import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { db } from "@/lib/db";
import { hashResetToken, isResetTokenUsable } from "@/lib/password-reset";
import { resetTokenSchema } from "@/lib/validators/auth";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await getTranslations("auth"))("metaReset"),
    // The token is in the URL: never leak it to other sites or search engines.
    referrer: "no-referrer",
    robots: { index: false, follow: false },
  };
}

async function isLinkValid(token: string): Promise<boolean> {
  if (!resetTokenSchema.safeParse(token).success) return false;
  const row = await db.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(token) },
    select: { expiresAt: true, usedAt: true },
  });
  return isResetTokenUsable(row);
}

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const t = await getTranslations("auth");

  if (!(await isLinkValid(token))) {
    return (
      <AuthCard title={t("linkInvalidTitle")} subtitle={t("linkInvalidText")}>
        <Link
          href="/forgot-password"
          className="inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-lingrow-primary px-4 text-[15px] font-bold text-lingrow-on-primary transition-colors hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
        >
          {t("newLink")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("resetTitle")} subtitle={t("resetSubtitle")}>
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
