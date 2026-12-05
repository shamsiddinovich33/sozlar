import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { Divider } from "@/components/auth/auth-divider";
import { GoogleButton } from "@/components/auth/google-button";
import { RegisterForm } from "@/components/auth/register-form";
import { authLinkClass } from "@/components/auth/styles";
import { withCallback } from "@/lib/redirect";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("metaRegister") };
}

type RegisterPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const raw = (await searchParams).callbackUrl;
  const callbackUrl = Array.isArray(raw) ? raw[0] : raw;
  const [t, tl] = await Promise.all([getTranslations("auth"), getTranslations("legal")]);

  return (
    <AuthCard title={t("registerTitle")} subtitle={t("registerSubtitle")}>
      <GoogleButton label={t("googleRegister")} callbackUrl={callbackUrl} />
      <Divider />
      <RegisterForm callbackUrl={callbackUrl} />
      <p className="text-center text-xs leading-relaxed text-lingrow-subtle">
        {tl.rich("agree", {
          terms: (chunks) => (
            <Link href="/terms" className={authLinkClass}>
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/privacy" className={authLinkClass}>
              {chunks}
            </Link>
          ),
        })}
      </p>
      <p className="text-center text-sm text-lingrow-text">
        {t("haveAccount")}{" "}
        <Link href={withCallback("/login", callbackUrl)} className={authLinkClass}>
          {t("signIn")}
        </Link>
      </p>
    </AuthCard>
  );
}
