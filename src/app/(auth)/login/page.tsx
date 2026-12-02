import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { Divider } from "@/components/auth/auth-divider";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
import { authLinkClass } from "@/components/auth/styles";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { isPasswordResetAvailable } from "@/lib/email";
import { withCallback } from "@/lib/redirect";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("metaLogin") };
}

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string | string[];
    error?: string | string[];
    reset?: string | string[];
  }>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = first(params.callbackUrl);
  const initialError = getAuthErrorMessage(first(params.error));
  const t = await getTranslations("auth");

  return (
    <AuthCard title={t("loginTitle")} subtitle={t("loginSubtitle")}>
      <GoogleButton callbackUrl={callbackUrl} />
      <Divider />
      <LoginForm
        callbackUrl={callbackUrl}
        initialError={initialError}
        canResetPassword={isPasswordResetAvailable()}
        notice={first(params.reset) === "1" ? t("resetDone") : null}
      />
      <p className="text-center text-sm text-lingrow-text">
        {t("noAccount")}{" "}
        <Link href={withCallback("/register", callbackUrl)} className={authLinkClass}>
          {t("registerLink")}
        </Link>
      </p>
    </AuthCard>
  );
}
