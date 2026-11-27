import type { Metadata } from "next";
import Link from "next/link";

import { AuthDivider } from "@/components/auth/auth-divider";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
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
    <div className="grid gap-6">
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-bold">{t("loginTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("loginSubtitle")}</p>
      </div>
      <GoogleButton callbackUrl={callbackUrl} />
      <AuthDivider />
      <LoginForm
        callbackUrl={callbackUrl}
        initialError={initialError}
        canResetPassword={isPasswordResetAvailable()}
        notice={first(params.reset) === "1" ? t("resetDone") : null}
      />
      <p className="text-center text-sm text-muted-foreground">
        {t("noAccount")}{" "}
        <Link
          href={withCallback("/register", callbackUrl)}
          className="font-semibold text-brand-text hover:underline"
        >
          {t("registerLink")}
        </Link>
      </p>
    </div>
  );
}
