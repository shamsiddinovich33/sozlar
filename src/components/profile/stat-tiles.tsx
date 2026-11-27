import { BookOpenText, Clock, Flame, Layers, Target, Trophy, type LucideIcon } from "lucide-react";

import type { ProfileStats } from "@/lib/queries/profile";
import { formatStudyTime } from "@/lib/stats";
import { useLocale, useTranslations } from "next-intl";

export function StatTiles({ stats }: { stats: ProfileStats }) {
  const t = useTranslations("profile.tiles");
  const locale = useLocale();
  const tiles: { label: string; value: string; icon: LucideIcon }[] = [
    { label: t("sets"), value: String(stats.totalSets), icon: Layers },
    { label: t("words"), value: String(stats.totalWords), icon: BookOpenText },
    { label: t("mastered"), value: String(stats.masteredWords), icon: Trophy },
    { label: t("streak"), value: t("streakDays", { count: stats.streak }), icon: Flame },
    {
      label: t("accuracy"),
      value: stats.accuracy === null ? "—" : `${stats.accuracy}%`,
      icon: Target,
    },
    { label: t("studyTime"), value: formatStudyTime(stats.studyMs, locale), icon: Clock },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {tiles.map(({ label, value, icon: Icon }) => (
        <div key={label} className="grid gap-2 rounded-xl bg-card p-4 shadow-sm">
          <dt className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </dt>
          <dd className="text-xl font-semibold tabular-nums sm:text-2xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
