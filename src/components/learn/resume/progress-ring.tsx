"use client";

import { motion, useReducedMotion } from "framer-motion";

import { useCountUp } from "@/hooks/use-count-up";

const R = 42;

/** Mastery ring: green stroke on a navy track, drawn from 0 to `percent`, percent in the middle. */
export function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const reduceMotion = useReducedMotion();
  const value = Math.min(100, Math.max(0, Math.round(percent)));
  const shown = useCountUp(value, true, 800);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="relative grid size-[120px] shrink-0 place-items-center"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeWidth="8"
          className="stroke-lingrow-track"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-emerald-400"
          initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: value / 100, opacity: value > 0 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <span aria-hidden className="text-2xl font-extrabold text-white tabular-nums">
        {shown}%
      </span>
    </div>
  );
}
