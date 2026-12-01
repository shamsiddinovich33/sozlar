"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Layers, Plus } from "lucide-react";

import { DEMO_SETS } from "@/components/landing/mockup/stats-mockup-data";
import { landingFocus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

const R = 15;

/** Circular progress ring that fills from 0 to `percent` when it mounts. */
function ProgressRing({
  percent,
  delay,
  reduceMotion,
}: {
  percent: number;
  delay: number;
  reduceMotion: boolean;
}) {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center" aria-hidden>
      <svg viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
        <circle
          cx="20"
          cy="20"
          r={R}
          fill="none"
          stroke="rgb(255 255 255 / 0.08)"
          strokeWidth="4"
        />
        <motion.circle
          cx="20"
          cy="20"
          r={R}
          fill="none"
          stroke="#FF6A13"
          strokeWidth="4"
          strokeLinecap="round"
          initial={reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: percent / 100 }}
          transition={{ duration: 1, delay, ease: "easeOut" }}
        />
      </svg>
      <span className="text-[10px] font-bold text-white tabular-nums">{percent}%</span>
    </span>
  );
}

/** Sets tab of the statistics-section mockup: the user's sets with their progress. */
export function SetsProgressList({ reduceMotion }: { reduceMotion: boolean }) {
  const t = useTranslations("landing.mockup");
  return (
    <div className="grid h-full content-start gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-white">{t("mySets")}</span>
        <Link
          href="/register"
          className={cn(
            "inline-flex items-center gap-1 rounded-lg bg-lingrow-primary px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-lingrow-on-primary transition-colors hover:bg-lingrow-primary-hover",
            landingFocus,
          )}
        >
          <Plus className="size-3" aria-hidden />
          {t("newSet")}
        </Link>
      </div>
      <ul className="grid gap-2">
        {DEMO_SETS.map((set, i) => (
          <motion.li
            key={set.title}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06 * i, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-lingrow-card px-3 py-1.5 transition-[transform,border-color,background-color] duration-200 hover:translate-x-1 hover:border-white/20 hover:bg-white/[0.06]">
              <span className="hidden size-8 shrink-0 place-items-center rounded-lg bg-lingrow-navy/60 text-[#93b4ff] sm:grid">
                <Layers className="size-4" aria-hidden />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="truncate text-xs font-semibold text-white">{set.title}</span>
                <span className="text-[10px] text-lingrow-subtle">
                  {t("setWords", { count: set.words })}
                </span>
              </span>
              <span className="sr-only">
                {t("setProgress", { title: set.title, percent: set.percent })}
              </span>
              <ProgressRing
                percent={set.percent}
                delay={reduceMotion ? 0 : 0.15 + 0.08 * i}
                reduceMotion={reduceMotion}
              />
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
