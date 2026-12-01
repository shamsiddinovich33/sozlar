"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Flame, Layers, type LucideIcon } from "lucide-react";

import { PERIOD_STATS, type StatsPeriod } from "@/components/landing/mockup/mockup-data";
import { PeriodMenu } from "@/components/landing/mockup/period-menu";
import { ProgressChart } from "@/components/landing/mockup/progress-chart";
import { RECENT_VISIBLE, RECENT_WORDS } from "@/components/landing/mockup/stats-mockup-data";
import { useCountUp } from "@/components/landing/mockup/use-count-up";
import { cn } from "@/lib/utils";

export type EntrancePhase = "static" | "hidden" | "entered";

/** Slide-up entrance with a stagger; nothing moves while the block is still off screen. */
function entrance(phase: EntrancePhase, index: number, reduceMotion: boolean) {
  const hidden = phase === "hidden";
  return {
    initial: false as const,
    animate: hidden ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 },
    transition:
      hidden || reduceMotion
        ? { duration: 0 }
        : { duration: 0.45, delay: 0.1 * index, ease: "easeOut" as const },
  };
}

function LiveCard({
  icon: Icon,
  tile,
  label,
  index,
  phase,
  reduceMotion,
  iconClassName,
  iconKey,
  children,
}: {
  icon: LucideIcon;
  tile: string;
  label: string;
  index: number;
  phase: EntrancePhase;
  reduceMotion: boolean;
  iconClassName?: string;
  /** Changing it replays the icon animation (the ✓ pulse) */
  iconKey?: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      {...entrance(phase, index, reduceMotion)}
      className="relative min-w-0 rounded-xl border border-white/10 bg-lingrow-card p-2 sm:p-2.5"
    >
      <span
        className={cn(
          "absolute top-2 right-2 hidden size-6 place-items-center rounded-md sm:grid",
          tile,
        )}
      >
        <Icon key={iconKey} className={cn("size-3.5", iconClassName)} aria-hidden />
      </span>
      <span className="grid min-w-0">
        {children}
        <span className="text-[10px] leading-tight [overflow-wrap:anywhere] text-lingrow-subtle">
          {label}
        </span>
      </span>
    </motion.div>
  );
}

const numberClass = "text-base leading-tight font-extrabold text-white tabular-nums sm:text-lg";

/** Number that rolls up (old value slides out, new one in) whenever `tick` changes. */
function TickingNumber({ value, tick }: { value: number; tick: number }) {
  return (
    <span className={cn("relative block overflow-hidden", numberClass)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={tick}
          className="block"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {value.toLocaleString("en-US")}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * "Live" statistics of the statistics-section mockup: the cards count up and slide in, the
 * chart draws itself, and every few seconds (`ticks`, driven by the parent) one more word is
 * mastered — the counter rolls up and the word slides into the "Recently mastered" feed.
 */
export function LiveStatistics({
  phase,
  ticks,
  reduceMotion,
}: {
  phase: EntrancePhase;
  ticks: number;
  reduceMotion: boolean;
}) {
  const t = useTranslations("landing.mockup");
  const locale = useLocale() as "uz" | "ru" | "en";
  const [period, setPeriod] = useState<StatsPeriod>("30");
  const data = PERIOD_STATS[period];
  const play = phase === "entered";

  const sets = useCountUp(data.sets, play);
  const mastered = useCountUp(data.mastered, play);
  const streak = useCountUp(data.streak, play);

  // Newest first: the word mastered on tick k is RECENT_WORDS[k % length].
  const feed = Array.from({ length: RECENT_VISIBLE }, (_, i) => ticks + RECENT_VISIBLE - 1 - i);

  return (
    <div className="grid h-full grid-cols-1 content-start gap-2">
      <motion.div
        {...entrance(phase, 0, reduceMotion)}
        className="flex items-center justify-between gap-2"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-white">
          {t("stats")}
          <span className="hidden items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-emerald-300 uppercase sm:inline-flex">
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse"
            />
            <span className="hidden xl:inline">{t("live")}</span>
          </span>
        </span>
        <PeriodMenu period={period} onChange={setPeriod} />
      </motion.div>

      <div className="grid grid-cols-3 gap-2">
        <LiveCard
          icon={Layers}
          tile="bg-lingrow-navy/60 text-[#93b4ff]"
          label={t("setsCount")}
          index={1}
          phase={phase}
          reduceMotion={reduceMotion}
        >
          <span className={numberClass}>{sets.toLocaleString("en-US")}</span>
        </LiveCard>
        <LiveCard
          icon={CheckCircle2}
          tile="bg-emerald-500/15 text-emerald-400"
          label={t("mastered")}
          index={2}
          phase={phase}
          reduceMotion={reduceMotion}
          iconKey={ticks}
          iconClassName={
            ticks > 0 ? "motion-safe:animate-[lingrow-pulse-once_0.6s_ease-out]" : undefined
          }
        >
          <TickingNumber value={mastered + ticks} tick={ticks} />
        </LiveCard>
        <LiveCard
          icon={Flame}
          tile="bg-lingrow-orange-soft text-lingrow-primary-hover"
          label={t("streak")}
          index={3}
          phase={phase}
          reduceMotion={reduceMotion}
          iconClassName="motion-safe:animate-[lingrow-burn_1.5s_ease-in-out_infinite]"
        >
          <span className={numberClass}>{streak.toLocaleString("en-US")}</span>
        </LiveCard>
      </div>

      <motion.div
        {...entrance(phase, 4, reduceMotion)}
        className="grid gap-1.5 rounded-xl border border-white/10 bg-lingrow-card px-3 py-2"
      >
        <span className="text-[11px] font-semibold text-white">{t("progress")}</span>
        <ProgressChart
          points={data.points}
          stepDays={data.stepDays}
          play={play}
          label={t("chart")}
          live
          heightClass="h-12"
          drawSeconds={1.2}
        />
      </motion.div>

      <motion.div {...entrance(phase, 5, reduceMotion)} className="grid gap-0.5">
        <span className="text-[11px] font-semibold text-white">{t("recentlyMastered")}</span>
        <ul className="relative grid gap-0.5" aria-label={t("recentlyMastered")}>
          <AnimatePresence initial={false} mode="popLayout">
            {feed.map((k) => {
              const item = RECENT_WORDS[k % RECENT_WORDS.length]!;
              return (
                <motion.li
                  key={k}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: -14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="flex h-[1.375rem] min-w-0 items-center gap-2 rounded-md bg-white/[0.03] px-2 text-[11px]"
                >
                  <span className="truncate font-semibold text-white">{item.word}</span>
                  <span className="min-w-0 flex-1 truncate text-lingrow-subtle">
                    {item.translation[locale]}
                  </span>
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" aria-hidden />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </motion.div>
    </div>
  );
}
