"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

const R = 42;

/**
 * Daily-goal ring: orange stroke on a navy track that draws to `done / goal`, with the count
 * in the middle. Turns green with a check once the goal is reached.
 */
export function ProgressRing({
  done,
  goal,
  label,
  unit,
  celebrateKey = 0,
  className,
}: {
  done: number;
  goal: number;
  /** Accessible name */
  label: string;
  /** Small word under the count ("words") */
  unit: string;
  /** Changing it plays a short celebration when the goal is reached (e.g. after saving) */
  celebrateKey?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const reached = goal > 0 && done >= goal;
  const ratio = goal > 0 ? Math.min(1, done / goal) : 0;
  const shown = useCountUp(done, true, 800);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={goal}
      aria-valuenow={Math.min(done, goal)}
      className={cn("relative grid size-32 place-items-center", className)}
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
          className={reached ? "stroke-emerald-400" : "stroke-lingrow-primary"}
          // A round cap would still show a dot at 0, so the stroke is hidden then.
          initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: ratio, opacity: ratio > 0 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      {reached && celebrateKey > 0 && !reduceMotion && <Celebration key={celebrateKey} />}
      <span aria-hidden className="grid justify-items-center leading-tight">
        {reached ? <Check className="mb-0.5 size-5 text-emerald-400" strokeWidth={3} /> : null}
        <span className="text-xl font-extrabold text-white tabular-nums">
          {shown} / {goal}
        </span>
        <span className="text-xs text-lingrow-text">{unit}</span>
      </span>
    </div>
  );
}

const CONFETTI = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return {
    x: Math.cos(angle) * 86,
    y: Math.sin(angle) * 86,
    color: i % 3 === 0 ? "bg-lingrow-primary" : i % 3 === 1 ? "bg-emerald-400" : "bg-white",
  };
});

/** Green glow pulse and a small confetti burst around the ring (transform/opacity only). */
function Celebration() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <motion.span
        className="absolute inset-0 rounded-full shadow-[0_0_32px_8px_rgb(52_211_153/0.55)]"
        initial={{ opacity: 0.9, scale: 0.9 }}
        animate={{ opacity: 0, scale: 1.25 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      {CONFETTI.map((c, i) => (
        <motion.span
          key={i}
          className={cn("absolute top-1/2 left-1/2 size-1.5 rounded-full", c.color)}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: c.x, y: c.y, opacity: 0, scale: 0.4 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.05 }}
        />
      ))}
    </span>
  );
}
