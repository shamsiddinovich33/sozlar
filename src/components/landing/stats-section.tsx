import { useTranslations } from "next-intl";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Flame,
  Layers,
  Settings,
  Star,
} from "lucide-react";

import { LingrowMark } from "@/components/brand/lingrow-mark";
import { Reveal } from "@/components/landing/reveal";
import { Badge, PrimaryLink } from "@/components/landing/ui";

/** Progress values (percent) for the mock chart, one point per few days. */
const POINTS = [46, 48, 53, 54, 55, 62, 60, 63, 68, 82, 72, 70];

function ProgressChart() {
  const width = 360;
  const height = 110;
  const step = width / (POINTS.length - 1);
  const xy = POINTS.map((v, i) => [i * step, height - (v / 100) * height] as const);
  const line = xy
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const peak = xy[9]!;
  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-28 w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="lingrow-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF6A13" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF6A13" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1="0"
            x2={width}
            y1={height * f}
            y2={height * f}
            stroke="rgb(255 255 255 / 0.06)"
          />
        ))}
        <path d={area} fill="url(#lingrow-area)" />
        <path
          d={line}
          fill="none"
          stroke="#FF6A13"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute -translate-x-1/2 -translate-y-full rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold text-lingrow-bg shadow"
        style={{
          left: `${(peak[0] / width) * 100}%`,
          top: `calc(${(peak[1] / height) * 100}% - 6px)`,
        }}
      >
        82%
      </span>
    </div>
  );
}

function DashboardMockup({ label }: { label: string }) {
  const t = useTranslations("landing.mockup");
  const stats = [
    { icon: Layers, value: "12", label: t("setsCount"), tile: "bg-lingrow-navy/60 text-[#93b4ff]" },
    {
      icon: CheckCircle2,
      value: "824",
      label: t("mastered"),
      tile: "bg-emerald-500/15 text-emerald-400",
    },
    {
      icon: Flame,
      value: "24",
      label: t("streak"),
      tile: "bg-lingrow-orange-soft text-lingrow-primary-hover",
    },
  ];
  return (
    <div role="img" aria-label={label} className="w-full">
      <div
        aria-hidden
        className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/10 bg-lingrow-bg shadow-2xl shadow-black/40 sm:grid-cols-[9rem_1fr]"
      >
        <div className="hidden content-start gap-1 border-r border-lingrow-border p-3 sm:grid">
          <div className="mb-2 flex items-center gap-2 px-2 text-sm font-bold text-white">
            <LingrowMark variant="dark" className="size-5" />
            Lingrow
          </div>
          <div className="flex items-center gap-2 px-2 py-2 text-xs text-lingrow-subtle">
            <BookOpen className="size-3.5" /> {t("sets")}
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-lingrow-orange-soft px-2 py-2 text-xs font-semibold text-white">
            <BarChart3 className="size-3.5 text-lingrow-primary" /> {t("stats")}
          </div>
          <div className="flex items-center gap-2 px-2 py-2 text-xs text-lingrow-subtle">
            <Settings className="size-3.5" /> {t("settings")}
          </div>
        </div>
        <div className="grid gap-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-white">{t("stats")}</span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-lingrow-text">
              {t("last30")} <ChevronDown className="size-3" />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map(({ icon: Icon, value, label: name, tile }) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-lingrow-card p-2.5 sm:p-3"
              >
                <span
                  className={`hidden size-8 shrink-0 place-items-center rounded-lg sm:grid ${tile}`}
                >
                  <Icon className="size-4" />
                </span>
                <span className="grid min-w-0">
                  <span className="text-base font-extrabold text-white tabular-nums sm:text-lg">
                    {value}
                  </span>
                  <span className="text-[10px] leading-tight break-words text-lingrow-subtle">
                    {name}
                  </span>
                </span>
              </div>
            ))}
          </div>
          <div className="grid gap-3 rounded-xl border border-white/10 bg-lingrow-card p-3 sm:p-4">
            <span className="text-xs font-semibold text-white">{t("progress")}</span>
            <ProgressChart />
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsSection() {
  const t = useTranslations("landing");
  return (
    <section aria-labelledby="stats-title" className="px-4 pb-24 sm:px-6 md:pb-28">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 rounded-3xl border border-lingrow-border bg-lingrow-bg-alt p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
        <Reveal className="grid gap-5">
          <Badge>
            <Star className="size-3.5" aria-hidden />
            {t("statsBadge")}
          </Badge>
          <h2
            id="stats-title"
            className="text-3xl leading-[1.1] font-extrabold tracking-tight text-balance text-white sm:text-4xl"
          >
            {t("statsTitle")}
          </h2>
          <p className="max-w-md text-lingrow-text">{t("statsText")}</p>
          <div>
            <PrimaryLink href="/register">{t("getStarted")}</PrimaryLink>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="min-w-0">
          <DashboardMockup label={t("mockup.dashboardLabel")} />
        </Reveal>
      </div>
    </section>
  );
}
