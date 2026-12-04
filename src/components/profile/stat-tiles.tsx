"use client";

import { BookOpenText, Clock, Flame, Layers, Target, Trophy, type LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { useCountUp } from "@/hooks/use-count-up";
import type { ProfileStats } from "@/lib/queries/profile";
import { formatStudyTime } from "@/lib/stats";
import { useLocale, useTranslations } from "next-intl";

/** A number that counts up from 0 on load (instant with reduced motion). */
function CountUp({ value, format }: { value: number; format?: (n: number) => string }) {
  const shown = useCountUp(value, true, 900);
  return <>{format ? format(shown) : shown.toLocaleString("en-US")}</>;
}

/** Six stat cards: sets, words, mastered, streak, accuracy, study time. */
export function StatTiles({ stats }: { stats: ProfileStats }) {
  const t = useTranslations("profile.tiles");
  const locale = useLocale();
  const tiles: { label: string; value: React.ReactNode; icon: LucideIcon }[] = [
    { label: t("sets"), value: <CountUp value={stats.totalSets} />, icon: Layers },
    { label: t("words"), value: <CountUp value={stats.totalWords} />, icon: BookOpenText },
    { label: t("mastered"), value: <CountUp value={stats.masteredWords} />, icon: Trophy },
    {
      label: t("streak"),
      value: <CountUp value={stats.streak} format={(n) => t("streakDays", { count: n })} />,
      icon: Flame,
    },
    {
      label: t("accuracy"),
      value:
        stats.accuracy === null ? "—" : <CountUp value={stats.accuracy} format={(n) => `${n}%`} />,
      icon: Target,
    },
    { label: t("studyTime"), value: formatStudyTime(stats.studyMs, locale), icon: Clock },
  ];
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map(({ label, value, icon: Icon }) => (
        <Card
          key={label}
          className="relative grid min-h-[84px] content-center gap-0.5 py-4 pr-4 pl-[76px]"
        >
          <dt className="truncate text-sm text-lingrow-text">
            <span className="absolute top-1/2 left-4 grid size-11 -translate-y-1/2 place-items-center rounded-xl bg-lingrow-orange-soft text-lingrow-primary-hover">
              <Icon className="size-5" aria-hidden />
            </span>
            {label}
          </dt>
          <dd className="text-xl font-bold text-white tabular-nums sm:text-2xl">{value}</dd>
        </Card>
      ))}
    </dl>
  );
}
