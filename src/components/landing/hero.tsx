import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Layers,
  PlayCircle,
  Plus,
  Settings,
  Sparkles,
  Volume2,
} from "lucide-react";

import { LingrowMark } from "@/components/brand/lingrow-mark";
import { Reveal } from "@/components/landing/reveal";
import { Badge, OutlineLink, PrimaryLink } from "@/components/landing/ui";

/** The app window drawn in HTML/CSS (decorative; described by `label`). */
function AppMockup({ label }: { label: string }) {
  const t = useTranslations("landing.mockup");
  return (
    <div role="img" aria-label={label} className="relative w-full max-w-xl">
      {/* Orange and navy glow behind the window */}
      <div
        aria-hidden
        className="absolute -inset-8 rounded-[3rem] bg-[radial-gradient(60%_60%_at_70%_40%,rgb(255_106_19/0.35),transparent_70%),radial-gradient(60%_60%_at_25%_75%,rgb(30_58_138/0.7),transparent_70%)] blur-2xl"
      />
      <div
        aria-hidden
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-lingrow-bg-alt shadow-2xl shadow-black/50 md:[transform:perspective(1400px)_rotateY(-10deg)_rotateX(5deg)_rotate(-2deg)]"
      >
        <div className="flex items-center gap-1.5 border-b border-lingrow-border px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[10rem_1fr]">
          <div className="hidden content-start gap-1 border-r border-lingrow-border p-3 sm:grid">
            <div className="mb-2 flex items-center gap-2 px-2 text-sm font-bold text-white">
              <LingrowMark variant="dark" className="size-5" />
              Lingrow
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-lingrow-orange-soft px-2 py-2 text-xs font-semibold text-white">
              <Layers className="size-3.5 text-lingrow-primary" /> {t("sets")}
            </div>
            <div className="flex items-center gap-2 px-2 py-2 text-xs text-lingrow-subtle">
              <BarChart3 className="size-3.5" /> {t("stats")}
            </div>
            <div className="flex items-center gap-2 px-2 py-2 text-xs text-lingrow-subtle">
              <Settings className="size-3.5" /> {t("settings")}
            </div>
          </div>
          <div className="grid gap-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">{t("sets")}</span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-lingrow-primary px-2.5 py-1.5 text-[11px] font-bold text-lingrow-on-primary">
                <Plus className="size-3" /> {t("newSet")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/10 text-lingrow-text">
                <ChevronLeft className="size-4" />
              </span>
              <div className="grid flex-1 justify-items-center gap-3 rounded-xl border border-white/10 bg-lingrow-card px-4 py-8 sm:py-10">
                <span className="text-xl font-bold text-white sm:text-2xl">opportunity</span>
                <span className="grid size-8 place-items-center rounded-full bg-white/5 text-lingrow-text">
                  <Volume2 className="size-4" />
                </span>
              </div>
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/10 text-lingrow-text">
                <ChevronRight className="size-4" />
              </span>
            </div>
            <div className="grid gap-2">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[10%] rounded-full bg-lingrow-primary" />
              </div>
              <span className="text-center text-[11px] text-lingrow-subtle tabular-nums">
                1 / 10
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const t = useTranslations("landing.hero");
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-14 px-4 pt-12 pb-20 sm:px-6 md:pt-20 md:pb-28 lg:grid-cols-[1.05fr_1fr]">
        <Reveal className="grid min-w-0 gap-6 text-center lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <Badge>
              <Sparkles className="size-3.5" aria-hidden />
              {t("badge")}
            </Badge>
          </div>
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
            {t("title")}
          </h1>
          <p className="mx-auto max-w-xl text-lg text-lingrow-text lg:mx-0">{t("text")}</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <PrimaryLink href="/register">
              {t("cta")}
              <ArrowRight className="size-4" aria-hidden />
            </PrimaryLink>
            <OutlineLink href="#qanday-ishlaydi">
              <PlayCircle className="size-4" aria-hidden />
              {t("how")}
            </OutlineLink>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="flex min-w-0 justify-center px-2 lg:justify-end">
          <AppMockup label={t("mockupLabel")} />
        </Reveal>
      </div>
    </section>
  );
}
