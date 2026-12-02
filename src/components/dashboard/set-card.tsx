import Link from "next/link";
import { useTranslations } from "next-intl";

import { Card } from "@/components/dashboard/card";
import { ProgressBar } from "@/components/dashboard/progress-bar";
import type { ProgressSet } from "@/types/dashboard";

/** "Continue learning" card: title, mastered count, progress and a Continue button. */
export function SetCard({ set }: { set: ProgressSet }) {
  const t = useTranslations("dashboard");
  return (
    <Card interactive className="flex h-full flex-col gap-3 p-4 sm:p-5">
      <div className="grid gap-1">
        <Link
          href={`/sets/${set.id}`}
          className="truncate font-bold text-white hover:underline focus-visible:underline focus-visible:outline-none"
        >
          {set.title}
        </Link>
        <span className="text-xs text-lingrow-text">
          {t("termsMastered", { mastered: set.masteredCount, total: set.cardCount })}
        </span>
      </div>
      <div className="grid gap-1.5">
        <ProgressBar value={set.progressPercent} label={t("progressLabel", { title: set.title })} />
        <span className="text-xs text-lingrow-subtle tabular-nums">{set.progressPercent}%</span>
      </div>
      <Link
        href={`/sets/${set.id}/learn`}
        className="mt-auto inline-flex h-8 w-fit items-center rounded-lg border border-white/[0.15] px-3 text-xs font-semibold text-white transition-[transform,border-color,color] duration-150 hover:-translate-y-px hover:border-lingrow-primary hover:text-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.98] motion-reduce:hover:translate-y-0"
        aria-label={t("continueSet", { title: set.title })}
      >
        {t("continue")}
      </Link>
    </Card>
  );
}
