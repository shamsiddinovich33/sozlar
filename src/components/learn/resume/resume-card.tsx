"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";

import { ProgressRing } from "@/components/learn/resume/progress-ring";
import { StatRow } from "@/components/learn/resume/stat-row";
import { WordChips } from "@/components/learn/resume/word-chips";
import type { QuestionMode } from "@/lib/learning";
import type { PromptSide } from "@/stores/learn-store";

export type ResumeStats = {
  percent: number;
  mastered: number;
  learning: number;
  fresh: number;
};

export type NextSession = {
  round: number;
  /** Words of the next round, in the order they become active */
  words: string[];
};

const pillClass =
  "inline-flex h-7 cursor-pointer items-center rounded-full border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-lingrow-text transition-colors hover:border-lingrow-primary/45 hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none";

/** "Welcome back" screen of Learn mode: progress, the next round, settings and the actions. */
export function ResumeCard({
  stats,
  next,
  questionMode,
  promptSide,
  onContinue,
  onStartOver,
  onOpenSettings,
}: {
  stats: ResumeStats;
  next: NextSession;
  questionMode: QuestionMode;
  promptSide: PromptSide;
  onContinue: () => void;
  onStartOver: () => void;
  onOpenSettings: () => void;
}) {
  const t = useTranslations("learn");
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      aria-labelledby="resume-title"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto grid w-full max-w-[640px] gap-6 rounded-2xl border border-lingrow-border bg-lingrow-card p-5 shadow-[0_20px_60px_rgb(0_0_0/0.35)] sm:p-8"
    >
      <div className="grid gap-1 text-center">
        <h2 id="resume-title" className="text-2xl font-extrabold text-white sm:text-[28px]">
          {t("welcome")}
        </h2>
        <p className="text-sm text-lingrow-text">{t("welcomeSubtitle")}</p>
      </div>

      <div className="flex flex-col items-center gap-6 rounded-xl bg-lingrow-bg-alt/60 p-5 sm:flex-row sm:gap-8 sm:px-8">
        <ProgressRing
          percent={stats.percent}
          label={t("masteredRing", { percent: stats.percent })}
        />
        <dl className="grid w-full gap-3 sm:flex-1">
          <StatRow tone="green" label={t("statMastered")} count={stats.mastered} />
          <StatRow tone="orange" label={t("statLearning")} count={stats.learning} />
          <StatRow tone="muted" label={t("statNew")} count={stats.fresh} />
        </dl>
      </div>

      {next.words.length > 0 && (
        <div className="grid gap-2.5 border-t border-white/[0.06] pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 className="text-[11px] font-bold tracking-[0.14em] text-lingrow-subtle uppercase">
              {t("nextSession")}
            </h3>
            <span className="text-sm font-semibold text-white">
              {t("roundInfo", { round: next.round, count: next.words.length })}
            </span>
          </div>
          <WordChips words={next.words} label={t("nextWords")} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="sr-only">{t("currentSettings")}</span>
        <button type="button" onClick={onOpenSettings} className={pillClass}>
          {t(`modes.${questionMode}.label`)}
        </button>
        <span aria-hidden className="text-lingrow-muted">
          ·
        </span>
        <button type="button" onClick={onOpenSettings} className={pillClass}>
          {promptSide === "definition" ? t("dirDefinition") : t("dirTerm")}
        </button>
      </div>

      <div className="grid justify-items-center gap-3">
        <button
          type="button"
          onClick={onContinue}
          autoFocus
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-lingrow-primary px-8 text-base font-bold text-lingrow-on-primary shadow-[0_8px_24px_color-mix(in_srgb,var(--color-lingrow-primary)_25%,transparent)] transition-[transform,background-color,box-shadow] duration-150 hover:-translate-y-px hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.98] active:bg-lingrow-primary-active motion-reduce:hover:translate-y-0 sm:w-auto sm:min-w-[200px]"
        >
          {t("continue")}
          <ArrowRight className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-lingrow-subtle transition-colors hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          {t("restart")}
        </button>
      </div>
    </motion.section>
  );
}
