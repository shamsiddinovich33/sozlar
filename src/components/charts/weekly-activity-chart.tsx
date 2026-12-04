"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatDay, weekdayShort } from "@/lib/dates";
import { useLocale, useTranslations } from "next-intl";

type Point = { day: string; count: number };

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  const t = useTranslations("charts");
  const locale = useLocale();
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-lg border border-white/[0.08] bg-lingrow-card px-3 py-2 text-sm text-white shadow-[0_8px_24px_rgb(0_0_0/0.4)]">
      <p className="text-lingrow-text">{formatDay(point.day, locale)}</p>
      <p className="font-semibold">{t("answers", { count: point.count })}</p>
    </div>
  );
}

/**
 * Answers per day this week, Monday first (single series, so no legend). Today's bar is full
 * orange, the other days a softer orange.
 */
export function WeeklyActivityChart({ data, today }: { data: Point[]; today: string }) {
  const t = useTranslations("charts");
  const locale = useLocale();
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const rows = data.map((d) => ({ ...d, label: weekdayShort(d.day, locale) }));

  return (
    <figure className="grid gap-3">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="font-bold text-white">{t("weekly")}</span>
        <span className="text-sm text-lingrow-text">{t("answers", { count: total })}</span>
      </figcaption>
      <div aria-hidden className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            accessibilityLayer={false}
            data={rows}
            margin={{ top: 8, right: 4, bottom: 0, left: -12 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" strokeWidth={1} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              width={40}
            />
            <Tooltip
              cursor={{ fill: "rgb(255 255 255 / 0.04)" }}
              content={<ChartTooltip />}
              isAnimationActive={false}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false}>
              {rows.map((row) => (
                <Cell
                  key={row.day}
                  fill={
                    row.day === today
                      ? "var(--color-lingrow-primary)"
                      : "color-mix(in srgb, var(--color-lingrow-primary) 45%, transparent)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* A table ignores width:1px, so the visually hidden wrapper is a div (no sideways scroll) */}
      <div className="sr-only">
        <table>
          <caption>{t("weeklyCaption")}</caption>
          <thead>
            <tr>
              <th scope="col">{t("day")}</th>
              <th scope="col">{t("answersHeader")}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day}>
                <td>{formatDay(d.day, locale)}</td>
                <td>{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
