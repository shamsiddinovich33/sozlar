"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check, CheckCircle2, ChevronDown, Flame, Layers, type LucideIcon } from "lucide-react";

import {
  DEFAULT_STATS,
  PERIOD_STATS,
  STATS_PERIODS,
  WEEKLY_ANSWERS,
  type StatsPeriod,
} from "@/components/landing/mockup/mockup-data";
import { ProgressChart } from "@/components/landing/mockup/progress-chart";
import { useCountUp } from "@/components/landing/mockup/use-count-up";
import { landingFocus } from "@/components/landing/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { weekdayShortByIndex, type DateLocale } from "@/lib/dates";
import { cn } from "@/lib/utils";

const PERIOD_LABEL = { "7": "last7", "30": "last30", "90": "last90" } as const;

function StatCard({
  icon: Icon,
  value,
  label,
  tile,
  flame,
  stacked,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
  tile: string;
  flame?: boolean;
  /** Icon above the number (narrow cards, e.g. the hero window) */
  stacked?: boolean;
}) {
  return (
    <div
      className={cn(
        "group/card flex min-w-0 gap-2 rounded-xl border border-white/10 bg-lingrow-card p-2.5 transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-white/20 sm:p-3",
        stacked ? "flex-col items-start gap-1 p-2 sm:p-2.5" : "items-center",
      )}
    >
      <span
        className={cn(
          "hidden shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover/card:scale-110 sm:grid",
          stacked ? "size-6" : "size-8",
          tile,
        )}
      >
        <Icon
          className={cn(
            "size-4",
            flame && "motion-safe:animate-[lingrow-flicker_1.6s_ease-in-out_infinite]",
          )}
          aria-hidden
        />
      </span>
      <span className="grid min-w-0">
        <span className="text-base font-extrabold text-white tabular-nums sm:text-lg">
          {value.toLocaleString("en-US")}
        </span>
        <span className="text-[10px] leading-tight [overflow-wrap:anywhere] text-lingrow-subtle">
          {label}
        </span>
      </span>
    </div>
  );
}

function StatCards({
  sets,
  mastered,
  streak,
  play,
  stacked,
}: {
  sets: number;
  mastered: number;
  streak: number;
  play: boolean;
  stacked?: boolean;
}) {
  const t = useTranslations("landing.mockup");
  const a = useCountUp(sets, play);
  const b = useCountUp(mastered, play);
  const c = useCountUp(streak, play);
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <StatCard
        icon={Layers}
        stacked={stacked}
        value={a}
        label={t("setsCount")}
        tile="bg-lingrow-navy/60 text-[#93b4ff]"
      />
      <StatCard
        icon={CheckCircle2}
        stacked={stacked}
        value={b}
        label={t("mastered")}
        tile="bg-emerald-500/15 text-emerald-400"
      />
      <StatCard
        icon={Flame}
        stacked={stacked}
        value={c}
        label={t("streak")}
        tile="bg-lingrow-orange-soft text-lingrow-primary-hover"
        flame
      />
    </div>
  );
}

/** Hero version: mini stats, a weekly bar chart and a caption. Animates when the tab opens. */
function CompactStatistics() {
  const t = useTranslations("landing.mockup");
  const locale = useLocale() as DateLocale;
  const reduceMotion = useReducedMotion();
  const max = Math.max(...WEEKLY_ANSWERS);
  return (
    <div className="grid h-full content-start gap-2">
      <span className="text-sm font-bold text-white">{t("stats")}</span>
      <StatCards {...DEFAULT_STATS} play stacked />
      <div className="grid gap-1.5 rounded-xl border border-white/10 bg-lingrow-card px-3 py-2.5">
        <span className="text-[11px] font-semibold text-white">{t("weekly")}</span>
        <div className="flex h-10 items-end gap-1.5">
          {WEEKLY_ANSWERS.map((count, i) => (
            <div key={i} className="grid flex-1 justify-items-center gap-1">
              <motion.span
                className="block w-full origin-bottom rounded-t bg-lingrow-primary/85"
                style={{ height: `${(count / max) * 26}px` }}
                initial={reduceMotion ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, delay: 0.05 * i, ease: "easeOut" }}
              />
              <span className="text-[9px] text-lingrow-subtle">
                {weekdayShortByIndex(i, locale)}
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-[11px] leading-snug text-lingrow-text">{t("statsCaption")}</p>
    </div>
  );
}

/** Statistics-section version: period dropdown, stats and the progress chart. */
function FullStatistics() {
  const t = useTranslations("landing.mockup");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [period, setPeriod] = useState<StatsPeriod>("30");
  const data = PERIOD_STATS[period];
  return (
    <div ref={ref} className="grid h-full content-start gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-white">{t("stats")}</span>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            aria-label={`${t("period")}: ${t(PERIOD_LABEL[period])}`}
            className={cn(
              "group/trigger inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-lingrow-text transition-colors hover:border-white/25 hover:text-white data-[state=open]:border-lingrow-primary/50",
              landingFocus,
            )}
          >
            {t(PERIOD_LABEL[period])}
            <ChevronDown
              className="size-3 transition-transform group-data-[state=open]/trigger:rotate-180"
              aria-hidden
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="min-w-40 border-white/10 bg-lingrow-card text-white"
          >
            {STATS_PERIODS.map((p) => (
              <DropdownMenuItem
                key={p}
                onSelect={() => setPeriod(p)}
                className="text-xs focus:bg-white/10 focus:text-white"
              >
                <Check
                  className={cn("size-3.5", p === period ? "opacity-100" : "opacity-0")}
                  aria-hidden
                />
                {t(PERIOD_LABEL[p])}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <StatCards sets={data.sets} mastered={data.mastered} streak={data.streak} play={inView} />
      <div className="grid gap-3 rounded-xl border border-white/10 bg-lingrow-card p-3 sm:p-4">
        <span className="text-xs font-semibold text-white">{t("progress")}</span>
        <ProgressChart
          points={data.points}
          stepDays={data.stepDays}
          play={inView}
          label={t("chart")}
        />
      </div>
    </div>
  );
}

export function StatisticsTab({ variant }: { variant: "compact" | "full" }) {
  return variant === "compact" ? <CompactStatistics /> : <FullStatistics />;
}
