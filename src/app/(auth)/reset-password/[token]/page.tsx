import type { Metadata } from "next";
import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Button } from "@/components/ui/button";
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
      <div className="grid gap-4 text-center">
        <h1 className="text-2xl font-bold">{t("linkInvalidTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("linkInvalidText")}</p>
        <Button asChild>
          <Link href="/forgot-password">{t("newLink")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-bold">{t("resetTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("resetSubtitle")}</p>
      </div>
      <ResetPasswordForm token={token} />
    </div>
  );
}
