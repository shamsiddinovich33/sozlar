"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { registerAction } from "@/app/(auth)/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthInput, type HintTone } from "@/components/auth/auth-input";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { PrimaryButton } from "@/components/auth/primary-button";
import { Form, FormField } from "@/components/ui/form";
import { registerSchema, usernameSchema, type RegisterInput } from "@/lib/validators/auth";
import { useTranslations } from "next-intl";

/** Live tone of the username hint: neutral until typed, then green/red by the existing rules. */
function usernameTone(value: string): HintTone {
  if (!value) return "neutral";
  return usernameSchema.safeParse(value).success ? "valid" : "invalid";
}

export function RegisterForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useTranslations("auth");
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", username: "", email: "", password: "" },
  });

  function onSubmit(values: RegisterInput) {
    setFormError(null);
    startTransition(async () => {
      const result = await registerAction(values, callbackUrl);
      if (!result || result.ok) return;
      setFormError(result.formError ?? null);
      const fieldErrors = Object.entries(result.fieldErrors ?? {}) as [
        keyof RegisterInput,
        string,
      ][];
      fieldErrors.forEach(([field, message], i) =>
        form.setError(field, { message }, { shouldFocus: i === 0 }),
      );
    });
  }

  const username = form.watch("username");
  const password = form.watch("password");

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="lingrow-stagger grid gap-4"
        noValidate
      >
        <AuthAlert message={formError} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <AuthInput
                label={t("name")}
                autoComplete="name"
                placeholder={t("namePlaceholder")}
                {...field}
              />
            )}
          />
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <AuthInput
                label={t("username")}
                autoComplete="username"
                autoCapitalize="none"
                placeholder={t("usernamePlaceholder")}
                hint={t("usernameHint")}
                hintTone={usernameTone(username)}
                {...field}
              />
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <AuthInput
              label={t("email")}
              type="email"
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              {...field}
            />
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <AuthInput label={t("password")} hint={t("passwordHint")}>
              <PasswordInput variant="lingrow" autoComplete="new-password" {...field} />
            </AuthInput>
          )}
        />
        <PasswordStrength password={password} />
        <PrimaryButton className="mt-2" loading={isPending}>
          {t("register")}
        </PrimaryButton>
      </form>
    </Form>
  );
}
