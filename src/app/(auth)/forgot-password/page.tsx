import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { isPasswordResetAvailable } from "@/lib/email";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("metaForgot") };
}

export default async function ForgotPasswordPage() {
  if (!isPasswordResetAvailable()) notFound();
  const t = await getTranslations("auth");
  return (
    <div className="grid gap-6">
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-bold">{t("forgotTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("forgotSubtitle")}</p>
      </div>
      <ForgotPasswordForm />
      <p className="text-center text-sm text-muted-foreground">
        {t("rememberedPassword")}{" "}
        <Link href="/login" className="font-semibold text-brand-text hover:underline">
          {t("signIn")}
        </Link>
      </p>
    </div>
  );
}
