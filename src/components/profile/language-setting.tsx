"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { setLocaleAction } from "@/i18n/actions";
import { LOCALES, LOCALE_NAMES, isLocale } from "@/i18n/config";

/** Interface language choice in the profile settings. */
export function LanguageSetting() {
  const t = useTranslations("profile");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <RadioGroup
      aria-label={t("language")}
      value={locale}
      disabled={pending}
      onValueChange={(value) => {
        if (!isLocale(value)) return;
        startTransition(async () => {
          await setLocaleAction(value);
          router.refresh();
        });
      }}
      className="grid gap-3 sm:max-w-xl sm:grid-cols-3"
    >
      {LOCALES.map((option) => (
        <Label
          key={option}
          htmlFor={`locale-${option}`}
          lang={option}
          className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-border p-3 font-normal has-[[data-state=checked]]:border-brand"
        >
          <RadioGroupItem value={option} id={`locale-${option}`} />
          <span className="w-6 text-xs font-bold text-muted-foreground uppercase">{option}</span>
          {LOCALE_NAMES[option]}
        </Label>
      ))}
    </RadioGroup>
  );
}
