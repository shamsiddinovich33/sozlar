"use client";

import { useId, useState, useTransition } from "react";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { changePassword } from "@/app/(app)/profile/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { authLabelClass } from "@/components/auth/styles";
import { saveButtonClass } from "@/components/profile/profile-form";
import { Button } from "@/components/ui/button";
import { changePasswordSchema } from "@/lib/validators/profile";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const t = useTranslations("profile");
  const tv = useTranslations("validation");
  const ids = useId();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const ready = !!next && !!confirm && (!hasPassword || !!current);
  const matches = confirm.length > 0 && next === confirm;

  function submit() {
    setError(null);
    const parsed = changePasswordSchema.safeParse({ currentPassword: current, newPassword: next });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "errors.invalid");
      return;
    }
    if (next !== confirm) {
      setError("validation.passwordsDontMatch");
      return;
    }
    startTransition(async () => {
      const result = await changePassword(parsed.data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success(hasPassword ? t("passwordChanged") : t("passwordSet"), {
        description: t("othersSignedOut"),
      });
    });
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
    >
      {!hasPassword && <p className="text-sm text-lingrow-text">{t("googleNoPassword")}</p>}
      <AuthAlert message={error} />
      <div className="grid gap-4 md:grid-cols-3">
        {hasPassword && (
          <div className="grid content-start gap-1.5">
            <label htmlFor={`${ids}-current`} className={authLabelClass}>
              {t("currentPassword")}
            </label>
            <PasswordInput
              variant="lingrow"
              id={`${ids}-current`}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              autoComplete="current-password"
            />
          </div>
        )}
        <div className="grid content-start gap-1.5">
          <label htmlFor={`${ids}-new`} className={authLabelClass}>
            {t("newPassword")}
          </label>
          <PasswordInput
            variant="lingrow"
            id={`${ids}-new`}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
            aria-describedby={`${ids}-new-hint`}
          />
          <PasswordStrength password={next} />
          <p id={`${ids}-new-hint`} className="text-xs text-lingrow-subtle">
            {t("passwordHint")}
          </p>
        </div>
        <div className="grid content-start gap-1.5">
          <label htmlFor={`${ids}-confirm`} className={authLabelClass}>
            {t("repeatPassword")}
          </label>
          <PasswordInput
            variant="lingrow"
            id={`${ids}-confirm`}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            aria-describedby={`${ids}-match`}
            aria-invalid={confirm.length > 0 && !matches}
          />
          <p
            id={`${ids}-match`}
            aria-live="polite"
            className={cn(
              "flex min-h-4 items-center gap-1 text-xs",
              matches ? "text-emerald-400" : "text-red-400",
            )}
          >
            {confirm.length > 0 &&
              (matches ? (
                <>
                  <Check className="size-3.5" aria-hidden />
                  {t("passwordsMatch")}
                </>
              ) : (
                <>
                  <X className="size-3.5" aria-hidden />
                  {tv("passwordsDontMatch")}
                </>
              ))}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isPending || !ready} className={saveButtonClass}>
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          {hasPassword ? t("changePassword") : t("setPassword")}
        </Button>
        {!ready && <span className="text-sm text-lingrow-subtle">{t("fillPasswords")}</span>}
      </div>
    </form>
  );
}
