"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Volume2 } from "lucide-react";

import { AUTOPLAY_MS, DEMO_WORDS } from "@/components/landing/mockup/mockup-data";
import { landingFocus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

const SWIPE_PX = 50;

/** Demo flashcards: arrows / ← → / swipe to move, click or Enter to flip, speaker to listen. */
export function SetsTab({
  interactive,
  autoplay,
  index,
  onIndexChange,
}: {
  interactive: boolean;
  /** Move to the next word every few seconds until the visitor interacts */
  autoplay: boolean;
  /** Current word, kept by the parent so it survives switching tabs */
  index: number;
  onIndexChange: (index: number) => void;
}) {
  const t = useTranslations("landing.mockup");
  const locale = useLocale() as "uz" | "ru" | "en";
  const reduceMotion = useReducedMotion();
  const [direction, setDirection] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const draggedRef = useRef(false);
  const indexRef = useRef(index);
  indexRef.current = index;
  const total = DEMO_WORDS.length;
  const card = DEMO_WORDS[index]!;

  const go = useCallback(
    (delta: number, byUser = true) => {
      setDirection(delta);
      onIndexChange((indexRef.current + delta + total) % total);
      setFlipped(false);
      if (byUser) setStopped(true);
    },
    [total, onIndexChange],
  );

  // Autoplay: pauses while hovered or focused, stops for good after any interaction.
  useEffect(() => {
    if (!autoplay || !interactive || stopped || paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) go(1, false);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, interactive, stopped, paused, reduceMotion, go]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function speak() {
    setStopped(true);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(card.word);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("en"));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (Math.abs(info.offset.x) > SWIPE_PX) go(info.offset.x < 0 ? 1 : -1);
  }

  return (
    <div
      className="grid h-full content-start gap-4"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (!interactive) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-white">{t("sets")}</span>
        <Link
          href="/register"
          tabIndex={interactive ? 0 : -1}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg bg-lingrow-primary px-2.5 py-1.5 text-[11px] font-bold text-lingrow-on-primary transition-[transform,background-color] duration-150 hover:bg-lingrow-primary-hover active:scale-[0.96]",
            landingFocus,
          )}
        >
          <Plus className="size-3" aria-hidden /> {t("newSet")}
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={!interactive}
          aria-label={t("prev")}
          className={cn(
            "grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 text-lingrow-text transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white",
            landingFocus,
          )}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>

        <div className="relative h-28 flex-1 sm:h-32">
          <AnimatePresence initial={false} mode="popLayout" custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -48 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="absolute inset-0 [perspective:800px]"
            >
              <motion.button
                type="button"
                disabled={!interactive}
                onClick={() => {
                  if (draggedRef.current) return;
                  setStopped(true);
                  setFlipped((f) => !f);
                }}
                drag={interactive ? "x" : false}
                dragSnapToOrigin
                dragElastic={0.5}
                onDragStart={() => {
                  draggedRef.current = true;
                }}
                onDragEnd={(e, info) => {
                  onDragEnd(e, info);
                  // Let the click that ends a drag through without flipping.
                  window.setTimeout(() => (draggedRef.current = false), 0);
                }}
                aria-pressed={flipped}
                aria-label={
                  flipped ? t("flipBack", { word: card.word }) : t("flip", { word: card.word })
                }
                className={cn(
                  "block size-full cursor-pointer touch-pan-y rounded-xl",
                  landingFocus,
                )}
              >
                <motion.span
                  className="relative block size-full [transform-style:preserve-3d]"
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={
                    reduceMotion ? { duration: 0 } : { duration: 0.45, ease: "easeInOut" }
                  }
                >
                  <span className="absolute inset-0 grid place-items-center rounded-xl border border-white/10 bg-lingrow-card pb-6 [backface-visibility:hidden]">
                    <span className="text-xl font-bold text-white sm:text-2xl">{card.word}</span>
                  </span>
                  <span className="absolute inset-0 grid [transform:rotateY(180deg)] place-content-center justify-items-center gap-1 rounded-xl border border-lingrow-primary/40 bg-lingrow-bg-alt pb-6 [backface-visibility:hidden]">
                    <span className="text-lg font-bold text-lingrow-primary-hover sm:text-xl">
                      {card.translation[locale]}
                    </span>
                    <span className="text-xs text-lingrow-text">{card.ipa}</span>
                  </span>
                </motion.span>
              </motion.button>
              <button
                type="button"
                onClick={speak}
                disabled={!interactive}
                aria-label={t("listen")}
                className={cn(
                  "absolute bottom-2 left-1/2 grid size-8 -translate-x-1/2 cursor-pointer place-items-center rounded-full bg-white/5 text-lingrow-text transition-colors hover:bg-white/10 hover:text-white",
                  speaking && "text-lingrow-primary-hover",
                  landingFocus,
                )}
              >
                {speaking && (
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-lingrow-primary/30 motion-safe:animate-ping"
                  />
                )}
                <Volume2 className="relative size-4" aria-hidden />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          disabled={!interactive}
          aria-label={t("next")}
          className={cn(
            "grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 text-lingrow-text transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white",
            landingFocus,
          )}
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <div className="grid gap-2">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full origin-left rounded-full bg-lingrow-primary transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${(index + 1) / total})` }}
          />
        </div>
        <span
          className="text-center text-[11px] text-lingrow-subtle tabular-nums"
          // Announce only changes the visitor made, not the autoplay
          aria-live={stopped ? "polite" : "off"}
        >
          {t("cardCount", { current: index + 1, total })}
        </span>
      </div>
    </div>
  );
}
