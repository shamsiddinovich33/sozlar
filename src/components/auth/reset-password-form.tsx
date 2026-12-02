"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { resetPassword } from "@/app/(auth)/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { PasswordInput } from "@/components/auth/password-input";
import { PrimaryButton } from "@/components/auth/primary-button";
import { authLabelClass } from "@/components/auth/styles";
import { resetPasswordSchema } from "@/lib/validators/auth";
import { useTranslations } from "next-intl";

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError(null);
    const parsed = resetPasswordSchema.safeParse({ token, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "errors.invalid");
      return;
    }
    if (password !== confirm) {
      setError("validation.passwordsDontMatch");
      return;
    }
    startTransition(async () => {
      const result = await resetPassword(parsed.data);
      if (!result.ok) {
        setError(result.formError);
        return;
      }
      router.replace("/login?reset=1");
    });
  }

  return (
    <form
      className="lingrow-stagger grid gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <AuthAlert message={error} />
      <div className="grid gap-2">
        <label htmlFor="reset-password" className={authLabelClass}>
          {t("newPassword")}
        </label>
        <PasswordInput
          variant="lingrow"
          id="reset-password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="text-xs text-lingrow-subtle">{t("passwordHint")}</p>
      </div>
      <div className="grid gap-2">
        <label htmlFor="reset-confirm" className={authLabelClass}>
          {t("repeatPassword")}
        </label>
        <PasswordInput
          variant="lingrow"
          id="reset-confirm"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>
      <PrimaryButton className="mt-2" loading={isPending} disabled={!password}>
        {t("savePassword")}
      </PrimaryButton>
    </form>
  );
}
