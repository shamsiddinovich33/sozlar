"use client";

import { useEffect, useRef, useState } from "react";

import { formatDay, shortMonth, weekdayShortByIndex } from "@/lib/dates";
import { heatLevel, type HeatmapCell } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";

const LEVEL_CLASS = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"] as const;
const CELL = 12;
const GAP = 3;

type HoverState = { day: string; count: number; x: number; y: number; alignEnd: boolean } | null;

/** GitHub-style activity grid: one column per week (Monday on top), navy → orange in 4 levels. */
export function StreakHeatmap({
  weeks,
  streak,
  activeDays,
}: {
  weeks: HeatmapCell[][];
  streak: number;
  activeDays: number;
}) {
  const t = useTranslations("charts");
  const locale = useLocale();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HoverState>(null);
  const cells = weeks.flat().filter((c): c is NonNullable<HeatmapCell> => c !== null);
  const max = Math.max(0, ...cells.map((c) => c.count));
  const active = cells.filter((c) => c.count > 0);

  // Show the most recent weeks first on narrow screens.
  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  // Label a column where a new month starts; skip a label that would collide with the next one.
  const months = weeks.map((week) => (week[0] ? shortMonth(week[0].day, locale) : ""));
  const starts = months.flatMap((m, i) => (i === 0 || m !== months[i - 1] ? [i] : []));
  const monthLabels = months.map((m, i) => {
    const at = starts.indexOf(i);
    if (at === -1) return "";
    const next = starts[at + 1] ?? weeks.length;
    return next - i >= 3 ? m : "";
  });

  return (
    <figure className="grid gap-3">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="font-bold text-white">{t("heatmap")}</span>
        <span className="text-sm text-lingrow-text">
          {t("heatmapSummary", { active: activeDays, streak })}
        </span>
      </figcaption>

      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label={t("heatmapScroll")}
        className="relative overflow-x-auto rounded-md pb-1 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <div
          role="img"
          aria-label={t("heatmapLabel", { weeks: weeks.length, active: activeDays, streak })}
          className="inline-grid gap-y-1"
          style={{
            gridTemplateColumns: `1.75rem repeat(${weeks.length}, ${CELL}px)`,
            columnGap: GAP,
          }}
          onMouseLeave={() => setHover(null)}
        >
          <span />
          {monthLabels.map((label, i) => (
            <span
              key={i}
              aria-hidden
              className="text-[10px] leading-3 whitespace-nowrap text-muted-foreground"
            >
              {label}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, row) => (
            <div key={row} className="contents">
              <span aria-hidden className="text-[10px] leading-3 text-muted-foreground">
                {row % 2 === 0 ? weekdayShortByIndex(row, locale) : ""}
              </span>
              {weeks.map((week, col) => {
                const cell = week[row];
                if (!cell) return <span key={col} style={{ width: CELL, height: CELL }} />;
                return (
                  <span
                    key={col}
                    aria-hidden
                    onMouseEnter={(e) => {
                      const box = e.currentTarget.getBoundingClientRect();
                      const parent = scrollerRef.current?.getBoundingClientRect();
                      const nearRightEdge = parent ? parent.right - box.right < 110 : false;
                      setHover({
                        alignEnd: nearRightEdge,
                        day: cell.day,
                        count: cell.count,
                        x:
                          box.left -
                          (parent?.left ?? 0) +
                          (scrollerRef.current?.scrollLeft ?? 0) +
                          CELL / 2,
                        y: box.top - (parent?.top ?? 0),
                      });
                    }}
                    className={cn(
                      "rounded-[3px] transition-transform hover:scale-125",
                      LEVEL_CLASS[heatLevel(cell.count, max)],
                    )}
                    style={{ width: CELL, height: CELL }}
                  />
                );
              })}
            </div>
          ))}
        </div>
        {hover && (
          <div
            role="presentation"
            className={cn(
              "pointer-events-none absolute z-10 -translate-y-full",
              hover.alignEnd ? "-translate-x-full" : "-translate-x-1/2",
              "rounded-lg border border-white/[0.08] bg-lingrow-card px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-[0_8px_24px_rgb(0_0_0/0.4)]",
            )}
            style={{ left: hover.x, top: hover.y - 6 }}
          >
            <span className="font-semibold">{t("answers", { count: hover.count })}</span> ·{" "}
            {formatDay(hover.day, locale)}
          </div>
        )}
      </div>

      <div
        aria-hidden
        className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground"
      >
        {t("less")}
        {LEVEL_CLASS.map((cls) => (
          <span key={cls} className={cn("size-3 rounded-[3px]", cls)} />
        ))}
        {t("more")}
      </div>

      {/* A table ignores width:1px, so the visually hidden wrapper is a div (no sideways scroll) */}
      <div className="sr-only">
        <table>
          <caption>{t("heatmapCaption")}</caption>
          <tbody>
            {active.map((c) => (
              <tr key={c.day}>
                <td>{formatDay(c.day, locale)}</td>
                <td>{t("answers", { count: c.count })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
