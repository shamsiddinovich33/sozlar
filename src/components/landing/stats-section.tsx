import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

import { AppMockup } from "@/components/landing/mockup/app-mockup";
import { Reveal } from "@/components/landing/reveal";
import { Badge, PrimaryLink } from "@/components/landing/ui";

export function StatsSection() {
  const t = useTranslations("landing");
  return (
    <section aria-labelledby="stats-title" className="px-4 pb-24 sm:px-6 md:pb-28">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 rounded-3xl border border-lingrow-border bg-lingrow-bg-alt p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
        <Reveal className="grid gap-5">
          <Badge>
            <Star className="size-3.5" aria-hidden />
            {t("statsBadge")}
          </Badge>
          <h2
            id="stats-title"
            className="text-3xl leading-[1.1] font-extrabold tracking-tight text-balance text-white sm:text-4xl"
          >
            {t("statsTitle")}
          </h2>
          <p className="max-w-md text-lingrow-text">{t("statsText")}</p>
          <div>
            <PrimaryLink href="/register">{t("getStarted")}</PrimaryLink>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="min-w-0">
          <AppMockup initialTab="stats" size="panel" />
        </Reveal>
      </div>
    </section>
  );
}
