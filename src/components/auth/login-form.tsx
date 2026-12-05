"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginAction } from "@/app/(auth)/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthInput } from "@/components/auth/auth-input";
import { PasswordInput } from "@/components/auth/password-input";
import { PrimaryButton } from "@/components/auth/primary-button";
import { authLinkClass } from "@/components/auth/styles";
import { Form, FormField } from "@/components/ui/form";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { useTranslations } from "next-intl";

type LoginFormProps = {
  callbackUrl?: string;
  initialError?: string | null;
  /** Shows the "Parolni unutdingizmi?" link */
  canResetPassword?: boolean;
  /** Success note after a password reset */
  notice?: string | null;
};

export function LoginForm({
  callbackUrl,
  initialError,
  canResetPassword = false,
  notice,
}: LoginFormProps) {
  const t = useTranslations("auth");
  const [formError, setFormError] = useState<string | null>(initialError ?? null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  function onSubmit(values: LoginInput) {
    setFormError(null);
    startTransition(async () => {
      const result = await loginAction(values, callbackUrl);
      if (result.ok) {
        // A full navigation, so the new session cookie is used everywhere at once.
        window.location.assign(result.redirectTo ?? "/dashboard");
        return;
      }
      setFormError(result.formError ?? null);
      form.setFocus("password");
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="lingrow-stagger grid gap-4"
        noValidate
      >
        {notice && !formError && <AuthAlert message={notice} tone="success" />}
        <AuthAlert message={formError} />
        <FormField
          control={form.control}
          name="identifier"
          render={({ field }) => (
            <AuthInput
              label={t("identifier")}
              autoComplete="username"
              autoCapitalize="none"
              placeholder={t("emailPlaceholder")}
              {...field}
            />
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <AuthInput
              label={t("password")}
              labelAside={
                canResetPassword && (
                  <Link href="/forgot-password" className={`text-sm ${authLinkClass}`}>
                    {t("forgot")}
                  </Link>
                )
              }
            >
              <PasswordInput variant="lingrow" autoComplete="current-password" {...field} />
            </AuthInput>
          )}
        />
        <PrimaryButton className="mt-2" loading={isPending}>
          {t("signIn")}
        </PrimaryButton>
      </form>
    </Form>
  );
}
