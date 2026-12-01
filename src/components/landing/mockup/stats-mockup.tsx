"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Layers, Settings, type LucideIcon } from "lucide-react";

import { LingrowMark } from "@/components/brand/lingrow-mark";
import type { MockupTab } from "@/components/landing/mockup/app-mockup";
import { LiveStatistics } from "@/components/landing/mockup/live-statistics";
import { SetsProgressList } from "@/components/landing/mockup/sets-progress-list";
import { SettingsTab } from "@/components/landing/mockup/settings-tab";
import { LIVE_TICK_MS } from "@/components/landing/mockup/stats-mockup-data";
import { TiltFrame } from "@/components/landing/mockup/tilt-frame";
import { useEntrance } from "@/components/landing/mockup/use-entrance";
import { landingFocus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

const TABS: { id: MockupTab; icon: LucideIcon }[] = [
  { id: "sets", icon: Layers },
  { id: "stats", icon: BarChart3 },
  { id: "settings", icon: Settings },
];

/** Delay before the first "live" update, so the count-up and chart can finish first. */
const FIRST_TICK_MS = 2600;

/**
 * The app window of the statistics section ("Take charge of your learning"). Same frame and
 * sidebar as the hero's AppMockup, but its tabs show live statistics, sets with progress rings
 * and the settings. Animations start when the window scrolls into view; the live updates run
 * only while it is on screen (and never with reduced motion).
 */
export function StatsMockup() {
  const t = useTranslations("landing.mockup");
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const { phase, inView, reduceMotion } = useEntrance(rootRef);
  const [tab, setTab] = useState<MockupTab>("stats");
  const [ticks, setTicks] = useState(0);
  const tabRefs = useRef<Record<MockupTab, HTMLButtonElement | null>>({
    sets: null,
    stats: null,
    settings: null,
  });

  const live = tab === "stats" && phase === "entered" && inView && !reduceMotion;
  useEffect(() => {
    if (!live) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = (ms: number) => {
      timer = setTimeout(() => {
        setTicks((n) => n + 1);
        // Every 3–4 seconds
        schedule(LIVE_TICK_MS - 500 + Math.random() * 1000);
      }, ms);
    };
    schedule(ticks === 0 ? FIRST_TICK_MS : LIVE_TICK_MS);
    return () => clearTimeout(timer);
    // `ticks` only picks the first delay when (re)starting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  function select(next: MockupTab, focus = false) {
    setTab(next);
    if (focus) tabRefs.current[next]?.focus();
  }

  function onTabKeyDown(e: React.KeyboardEvent) {
    const i = TABS.findIndex((x) => x.id === tab);
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (move) {
      e.preventDefault();
      select(TABS[(i + move + TABS.length) % TABS.length]!.id, true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(TABS[e.key === "Home" ? 0 : TABS.length - 1]!.id, true);
    }
  }

  const label = { sets: t("sets"), stats: t("stats"), settings: t("settings") };

  return (
    <TiltFrame maxTilt={5} className="w-full">
      <div
        ref={rootRef}
        role="group"
        aria-label={t("region")}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-lingrow-bg-alt shadow-2xl shadow-black/50"
      >
        <div
          aria-hidden
          className="flex items-center gap-1.5 border-b border-lingrow-border px-4 py-3"
        >
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="grid grid-cols-[3rem_1fr] sm:grid-cols-[10rem_1fr]">
          <div className="grid content-start gap-1 border-r border-lingrow-border p-2 sm:p-3">
            <div
              aria-hidden
              className="mb-2 flex items-center justify-center gap-2 px-1 text-sm font-bold text-white sm:justify-start sm:px-2"
            >
              <LingrowMark variant="dark" className="size-5 shrink-0" />
              <span className="hidden sm:inline">Lingrow</span>
            </div>
            <div
              role="tablist"
              aria-label={t("tabs")}
              aria-orientation="vertical"
              onKeyDown={onTabKeyDown}
              className="grid gap-1"
            >
              {TABS.map(({ id: tabId, icon: Icon }) => {
                const selected = tab === tabId;
                return (
                  <button
                    key={tabId}
                    ref={(el) => {
                      tabRefs.current[tabId] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${id}-tab-${tabId}`}
                    aria-selected={selected}
                    aria-controls={`${id}-panel`}
                    aria-label={label[tabId]}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(tabId)}
                    className={cn(
                      "relative flex cursor-pointer items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs transition-colors sm:justify-start",
                      selected
                        ? "font-semibold text-white"
                        : "text-lingrow-subtle hover:bg-white/5 hover:text-white",
                      landingFocus,
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={`${id}-tab-indicator`}
                        aria-hidden
                        className="absolute inset-0 rounded-lg bg-lingrow-orange-soft"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 500, damping: 38 }
                        }
                      />
                    )}
                    <Icon
                      className={cn("relative size-3.5", selected && "text-lingrow-primary")}
                      aria-hidden
                    />
                    <span className="relative hidden sm:inline">{label[tabId]}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${tab}`}
            className={cn("relative min-w-0 overflow-hidden p-4 sm:p-5", "h-[21rem]")}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                className="h-full"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {tab === "sets" && <SetsProgressList reduceMotion={reduceMotion} />}
                {tab === "stats" && (
                  <LiveStatistics phase={phase} ticks={ticks} reduceMotion={reduceMotion} />
                )}
                {tab === "settings" && <SettingsTab interactive />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </TiltFrame>
  );
}
