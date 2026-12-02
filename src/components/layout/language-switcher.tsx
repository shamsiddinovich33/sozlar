"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Check, Globe, Languages, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setLocaleAction } from "@/i18n/actions";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/** Interface language menu (the globe button in headers). */
export function LanguageSwitcher({
  className,
  variant = "ghost",
}: {
  className?: string;
  /** "pill": outlined globe pill of the app top bar */
  variant?: "ghost" | "pill";
}) {
  const t = useTranslations("language");
  const current = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(locale: Locale) {
    if (locale === current) return;
    startTransition(async () => {
      await setLocaleAction(locale);
      router.refresh();
    });
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {variant === "pill" ? (
          <button
            type="button"
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-white/[0.12] px-2.5 text-xs font-bold text-white uppercase transition-colors hover:border-white/25 hover:bg-white/[0.04] focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none disabled:opacity-60 data-[state=open]:border-lingrow-primary/50",
              className,
            )}
            aria-label={t("label", { language: LOCALE_NAMES[current] })}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Globe className="size-4" aria-hidden />
            )}
            {current}
          </button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className={cn("gap-1.5 px-2 font-semibold uppercase", className)}
            aria-label={t("label", { language: LOCALE_NAMES[current] })}
            disabled={pending}
          >
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Languages aria-hidden />}
            {current}
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {LOCALES.map((locale) => (
          <DropdownMenuItem key={locale} onSelect={() => choose(locale)} lang={locale}>
            <span className="w-6 text-xs font-bold text-muted-foreground uppercase">{locale}</span>
            {LOCALE_NAMES[locale]}
            {locale === current && <Check className="ml-auto" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
