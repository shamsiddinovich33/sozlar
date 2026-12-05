import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MailX } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { confirmEmailToken } from "@/lib/email-verification";
import { hashResetToken } from "@/lib/password-reset";
import { resetTokenSchema } from "@/lib/validators/auth";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await getTranslations("verify"))("meta"),
    // The token is in the URL: never leak it to other sites or search engines.
    referrer: "no-referrer",
    robots: { index: false, follow: false },
  };
}

const buttonClass =
  "inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-lingrow-primary px-4 text-[15px] font-bold text-lingrow-on-primary transition-colors hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none";

/** Opened from the confirmation email: confirms the address the link was sent to. */
export default async function VerifyEmailPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getTranslations("verify");
  const result = resetTokenSchema.safeParse(token).success
    ? await confirmEmailToken(hashResetToken(token))
    : "invalid";

  if (result === "invalid") {
    return (
      <AuthCard title={t("invalidTitle")} subtitle={t("invalidText")}>
        <span className="grid size-14 place-items-center rounded-2xl bg-red-400/15 text-red-300">
          <MailX className="size-7" aria-hidden />
        </span>
        <Link href="/settings#profile" className={buttonClass}>
          {t("toSettings")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("doneTitle")}
      subtitle={result === "already" ? t("alreadyText") : t("doneText")}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-emerald-400/15 text-emerald-400">
        <CheckCircle2 className="size-7" aria-hidden />
      </span>
      <Link href="/dashboard" className={buttonClass}>
        {t("toHome")}
      </Link>
    </AuthCard>
  );
}
