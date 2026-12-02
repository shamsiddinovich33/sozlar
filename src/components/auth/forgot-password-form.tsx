"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";

import { requestPasswordReset } from "@/app/(auth)/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthInput } from "@/components/auth/auth-input";
import { PrimaryButton } from "@/components/auth/primary-button";
import { Form, FormField } from "@/components/ui/form";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validators/auth";
import { useTranslations } from "next-intl";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: ForgotPasswordInput) {
    setFormError(null);
    startTransition(async () => {
      const result = await requestPasswordReset(values);
      if (result.ok) setSentTo(values.email);
      else setFormError(result.formError);
    });
  }

  if (sentTo) {
    return (
      <div role="status" className="grid justify-items-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-emerald-400/15 text-emerald-400">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <p className="font-semibold text-white">{t("checkEmail")}</p>
        <p className="text-sm text-lingrow-text">
          {t.rich("sentText", {
            email: sentTo,
            b: (chunks) => <span className="font-semibold text-white">{chunks}</span>,
          })}
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="inline-flex h-10 cursor-pointer items-center rounded-[10px] border border-white/[0.12] px-4 text-sm font-semibold text-white transition-colors hover:bg-white/[0.04] focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
        >
          {t("otherEmail")}
        </button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="lingrow-stagger grid gap-4"
        noValidate
      >
        <AuthAlert message={formError} />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <AuthInput
              label={t("email")}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder={t("emailPlaceholder")}
              {...field}
            />
          )}
        />
        <PrimaryButton className="mt-2" loading={isPending}>
          {t("sendLink")}
        </PrimaryButton>
      </form>
    </Form>
  );
}
