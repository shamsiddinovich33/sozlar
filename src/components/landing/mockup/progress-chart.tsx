"use client";

import { useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { addDays, formatDay, toDayKey, type DateLocale } from "@/lib/dates";
import { cn } from "@/lib/utils";

const W = 360;
const H = 110;

/**
 * The orange progress line. When `play` turns on the line draws itself from left to right,
 * the area fades in and the peak tooltip pops in; hovering shows the nearest point.
 */
export function ProgressChart({
  points,
  stepDays,
  play,
  label,
  live = false,
  heightClass = "h-28",
  drawSeconds = 1.1,
}: {
  points: readonly number[];
  stepDays: number;
  play: boolean;
  label: string;
  /** Pulsing "live" dot with a radar ring on the last point */
  live?: boolean;
  heightClass?: string;
  /** Duration of the line drawing itself */
  drawSeconds?: number;
}) {
  const locale = useLocale() as DateLocale;
  const reduceMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [hover, setHover] = useState<number | null>(null);
  // The peak tooltip waits for the line only the first time; afterwards it comes back at once.
  const poppedRef = useRef(false);

  const { line, area, xy, peak } = useMemo(() => {
    const step = W / (points.length - 1);
    const xy = points.map((v, i) => [i * step, H - (v / 100) * H] as const);
    const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const peak = points.indexOf(Math.max(...points));
    return { line, area: `${line} L${W} ${H} L0 ${H} Z`, xy, peak };
  }, [points]);

  const today = toDayKey(new Date());
  const dateOf = (i: number) =>
    formatDay(addDays(today, -(points.length - 1 - i) * stepDays), locale);
  const shown = hover ?? peak;
  const [sx, sy] = xy[shown]!;

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const { clientX } = e;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const rect = boxRef.current?.getBoundingClientRect();
      if (!rect) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      setHover(Math.round(ratio * (points.length - 1)));
    });
  }

  const drawDuration = reduceMotion ? 0 : drawSeconds;

  return (
    <div
      ref={boxRef}
      className={cn("relative touch-pan-y", heightClass)}
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        cancelAnimationFrame(frameRef.current);
        setHover(null);
      }}
      role="img"
      aria-label={`${label}: ${points.map((v, i) => `${dateOf(i)} ${v}%`).join(", ")}`}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="size-full overflow-visible"
        aria-hidden
      >
        <defs>
          <linearGradient id="lingrow-mock-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF6A13" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF6A13" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgb(255 255 255 / 0.06)" />
        ))}
        <motion.path
          key={`area-${line}`}
          d={area}
          fill="url(#lingrow-mock-area)"
          initial={{ opacity: 0 }}
          animate={{ opacity: play ? 1 : 0 }}
          transition={{ duration: 0.6, delay: drawDuration * (live ? 0.85 : 0.6) }}
        />
        <motion.path
          key={`line-${line}`}
          d={line}
          fill="none"
          stroke="#FF6A13"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: play ? 1 : 0 }}
          transition={{ duration: drawDuration, ease: "easeInOut" }}
        />
      </svg>

      {hover !== null && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/25"
          style={{ left: `${(sx / W) * 100}%` }}
        />
      )}
      {live && play && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute grid size-3 -translate-x-1/2 -translate-y-1/2 place-items-center"
          style={{
            left: `${(xy[xy.length - 1]![0] / W) * 100}%`,
            top: `${(xy[xy.length - 1]![1] / H) * 100}%`,
          }}
          initial={reduceMotion ? false : { opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: reduceMotion ? 0 : drawDuration, duration: 0.3 }}
        >
          <span className="absolute inset-0 rounded-full bg-lingrow-primary/60 motion-safe:animate-[lingrow-radar_1.8s_ease-out_infinite]" />
          <span className="relative size-2.5 rounded-full border-2 border-white bg-lingrow-primary shadow-[0_0_10px_rgb(255_106_19/0.8)]" />
        </motion.span>
      )}
      <AnimatePresence>
        {play && (
          <motion.span
            key={hover === null ? "peak" : "hover"}
            aria-hidden
            className="pointer-events-none absolute z-10 grid -translate-x-1/2 -translate-y-full justify-items-center rounded-md bg-white px-1.5 py-0.5 text-[10px] leading-tight font-bold whitespace-nowrap text-lingrow-bg shadow"
            style={{ left: `${(sx / W) * 100}%`, top: `calc(${(sy / H) * 100}% - 6px)` }}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={
              hover === null
                ? {
                    delay: poppedRef.current ? 0 : drawDuration,
                    type: "spring",
                    stiffness: 420,
                    damping: 18,
                  }
                : { duration: 0.12 }
            }
            onAnimationComplete={() => {
              poppedRef.current = true;
            }}
          >
            {hover !== null && <span className="font-medium text-slate-600">{dateOf(hover)}</span>}
            {points[shown]}%
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
