import Link from "next/link";
import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const t = useTranslations("landing");
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label={t("navLabel")} className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button asChild variant="ghost">
            <Link href="/login">{t("signIn")}</Link>
          </Button>
          <Button asChild variant="cta" className="hidden sm:inline-flex">
            <Link href="/register">{t("getStarted")}</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
