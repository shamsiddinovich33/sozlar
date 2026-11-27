import Link from "next/link";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/layout/logo";

export function SiteFooter() {
  const t = useTranslations("landing");
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="grid gap-2">
          <Logo />
          <p className="text-sm text-muted-foreground">{t("footerTagline")}</p>
        </div>
        <nav aria-label={t("footerNav")} className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="#imkoniyatlar" className="text-muted-foreground hover:text-foreground">
            {t("footerFeatures")}
          </Link>
          <Link href="#qanday-ishlaydi" className="text-muted-foreground hover:text-foreground">
            {t("footerHow")}
          </Link>
          <Link href="#savollar" className="text-muted-foreground hover:text-foreground">
            {t("footerFaq")}
          </Link>
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            {t("signIn")}
          </Link>
        </nav>
      </div>
      <p className="pb-8 text-center text-xs text-muted-foreground">
        {t("rights", { year: new Date().getFullYear() })}
      </p>
    </footer>
  );
}
