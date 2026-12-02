import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { authLinkClass } from "@/components/auth/styles";
import { isPasswordResetAvailable } from "@/lib/email";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("metaForgot") };
}

export default async function ForgotPasswordPage() {
  if (!isPasswordResetAvailable()) notFound();
  const t = await getTranslations("auth");
  return (
    <AuthCard title={t("forgotTitle")} subtitle={t("forgotSubtitle")}>
      <ForgotPasswordForm />
      <p className="text-center text-sm text-lingrow-text">
        {t("rememberedPassword")}{" "}
        <Link href="/login" className={authLinkClass}>
          {t("signIn")}
        </Link>
      </p>
    </AuthCard>
  );
}
