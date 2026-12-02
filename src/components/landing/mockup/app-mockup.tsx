"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BarChart3, Layers, Settings, type LucideIcon } from "lucide-react";

import { LingrowMark } from "@/components/brand/lingrow-mark";
import { SettingsTab } from "@/components/landing/mockup/settings-tab";
import { StatisticsTab } from "@/components/landing/mockup/statistics-tab";
import { TiltFrame } from "@/components/landing/mockup/tilt-frame";
import { WordScramble } from "@/components/landing/mockup/word-scramble";
import { SCRAMBLE_TIMING } from "@/components/landing/mockup/word-scramble-data";
import { landingFocus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

export type MockupTab = "sets" | "stats" | "settings";

const TABS: { id: MockupTab; icon: LucideIcon }[] = [
  { id: "sets", icon: Layers },
  { id: "stats", icon: BarChart3 },
  { id: "settings", icon: Settings },
];

/**
 * The Lingrow app window shown on the landing page. `size="hero"` is the tilted window next to
 * the headline (word scramble, compact statistics); `size="panel"` sits in the statistics
 * section (full statistics with the progress chart). The window keeps its size on every tab.
 */
export function AppMockup({
  initialTab = "sets",
  interactive = true,
  size = "hero",
}: {
  initialTab?: MockupTab;
  interactive?: boolean;
  size?: "hero" | "panel";
}) {
  const t = useTranslations("landing.mockup");
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [tab, setTab] = useState<MockupTab>(initialTab);
  const [wordIndex, setWordIndex] = useState(0);
  const [scrambleStarted, setScrambleStarted] = useState(false);
  const tabRefs = useRef<Record<MockupTab, HTMLButtonElement | null>>({
    sets: null,
    stats: null,
    settings: null,
  });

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
    <TiltFrame tilted={size === "hero"} className="w-full">
      <div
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
                    disabled={!interactive}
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
            className={cn(
              "relative min-w-0 overflow-hidden p-4 sm:p-5",
              size === "hero" ? "h-[19rem]" : "h-[21rem]",
            )}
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
                {tab === "sets" && (
                  <WordScramble
                    interactive={interactive}
                    index={wordIndex}
                    onIndexChange={setWordIndex}
                    startDelayMs={
                      scrambleStarted ? SCRAMBLE_TIMING.resume : SCRAMBLE_TIMING.firstStart
                    }
                    onStarted={() => setScrambleStarted(true)}
                  />
                )}
                {tab === "stats" && (
                  <StatisticsTab variant={size === "hero" ? "compact" : "full"} />
                )}
                {tab === "settings" && <SettingsTab interactive={interactive} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </TiltFrame>
  );
}
