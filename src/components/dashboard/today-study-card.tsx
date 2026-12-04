import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";

import { Card } from "@/components/dashboard/card";
import { ProgressBar } from "@/components/dashboard/progress-bar";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import type { TodayStudy } from "@/types/dashboard";

/** Hero card: the set to study today and the daily-goal ring. */
export function TodayStudyCard({
  today,
  practicedToday,
  dailyGoal,
}: {
  today: TodayStudy | null;
  practicedToday: number;
  dailyGoal: number;
}) {
  const t = useTranslations("dashboard");
  const goalPercent =
    dailyGoal > 0 ? Math.min(100, Math.round((practicedToday / dailyGoal) * 100)) : 0;
  const reached = practicedToday >= dailyGoal;

  return (
    <section aria-labelledby="today-title" className="relative">
      {/* Soft orange glow behind the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-3 -inset-y-6 -z-10 rounded-[2rem] bg-[radial-gradient(60%_80%_at_30%_50%,color-mix(in_srgb,var(--color-lingrow-primary)_14%,transparent),transparent_70%)] blur-xl sm:-inset-6"
      />
      <Card className="grid gap-6 p-5 shadow-[0_20px_60px_rgb(0_0_0/0.35)] sm:p-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
        <div className="grid min-w-0 gap-4">
          <div className="grid gap-1.5">
            <h2
              id="today-title"
              className="text-[11px] font-bold tracking-[0.14em] text-lingrow-subtle uppercase"
            >
              {t("todayLabel")}
            </h2>
            {today ? (
              <>
                <p className="truncate text-2xl font-extrabold text-white sm:text-3xl">
                  {today.set.title}
                </p>
                <p className="text-sm text-lingrow-text">
                  {t("toLearn", { count: today.toLearn })}
                  {today.dueCount > 0 && <> · {t("smartReview")}</>}
                </p>
              </>
            ) : (
              <p className="text-lg font-bold text-white">{t("allDone")}</p>
            )}
          </div>
          {today && (
            <div className="grid gap-1.5">
              <ProgressBar
                value={today.set.cardCount ? (today.practicedToday / today.set.cardCount) * 100 : 0}
                label={t("practicedLabel", { title: today.set.title })}
              />
              <span className="text-xs text-lingrow-subtle tabular-nums">
                {t("practicedToday", { done: today.practicedToday, total: today.set.cardCount })}
              </span>
            </div>
          )}
          {today && (
            <Link
              href={`/sets/${today.set.id}/learn`}
              className="inline-flex h-11 w-fit items-center gap-2 rounded-[10px] bg-lingrow-primary px-5 text-sm font-bold text-lingrow-on-primary shadow-[0_8px_24px_color-mix(in_srgb,var(--color-lingrow-primary)_25%,transparent)] transition-[transform,background-color,box-shadow] duration-150 hover:-translate-y-px hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.98] active:bg-lingrow-primary-active motion-reduce:hover:translate-y-0"
            >
              {t("startStudying")}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>

        <div className="grid justify-items-center gap-2 border-t border-white/[0.06] pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-10">
          <span className="text-[11px] font-bold tracking-[0.14em] text-lingrow-subtle uppercase">
            {t("dailyGoal")}
          </span>
          <ProgressRing
            done={practicedToday}
            goal={dailyGoal}
            unit={t("words")}
            label={t("goalLabel", { done: practicedToday, goal: dailyGoal })}
          />
          <span
            className={
              reached ? "text-xs font-semibold text-emerald-400" : "text-xs text-lingrow-text"
            }
          >
            {reached ? t("goalDone") : t("goalPercent", { percent: goalPercent })}
          </span>
          <Link
            href="/profile#settings-daily-goal"
            className="rounded-md text-xs font-semibold text-lingrow-primary-hover underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
          >
            {t("changeGoal")}
          </Link>
        </div>
      </Card>
    </section>
  );
}
