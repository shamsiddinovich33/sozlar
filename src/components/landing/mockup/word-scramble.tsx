"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";

import {
  SCRAMBLE_MAX_LETTERS,
  SCRAMBLE_TIMING as T,
  SCRAMBLE_WORDS,
} from "@/components/landing/mockup/word-scramble-data";
import { landingFocus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

type Phase = "scatter" | "assemble" | "done";

const SNAP = { type: "spring", stiffness: 260, damping: 20 } as const;
const DRIFT = { type: "spring", stiffness: 120, damping: 18 } as const;
const STAGGER_S = 0.04;
const MAX_TILE_PX = 40;

/** Small deterministic PRNG, so the server and the first client render scatter alike. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Letters of a word with stable keys ("E0", "E1", …): when the next word shares a letter, the
 * same tile flies to its new place instead of being replaced.
 */
function tilesOf(word: string) {
  const seen: Record<string, number> = {};
  return [...word].map((ch, slot) => {
    const n = (seen[ch] = (seen[ch] ?? -1) + 1);
    return { key: `${ch}${n}`, ch, slot };
  });
}

/**
 * The hero mockup's Sets tab: scrambled letter tiles fly together into a word, the word glows,
 * earns "+10 XP" and then morphs into the next one. Hovering the word pauses the loop, clicking
 * it skips ahead; the loop only runs while the tab is open and the hero is on screen.
 */
export function WordScramble({
  index,
  onIndexChange,
  startDelayMs,
  onStarted,
  interactive,
}: {
  /** Current word, kept by the parent so it survives switching tabs */
  index: number;
  onIndexChange: (index: number) => void;
  /** Wait before the first assemble (longer on page load, short when returning to the tab) */
  startDelayMs: number;
  onStarted: () => void;
  interactive: boolean;
}) {
  const t = useTranslations("landing.mockup");
  const reduceMotion = !!useReducedMotion();
  const areaRef = useRef<HTMLButtonElement>(null);
  const inView = useInView(areaRef, { amount: 0.3 });
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [phase, setPhase] = useState<Phase>("scatter");
  const [round, setRound] = useState(0);
  const [hovered, setHovered] = useState(false);
  const startedRef = useRef(false);

  const total = SCRAMBLE_WORDS.length;
  const entry = SCRAMBLE_WORDS[index]!;
  const tiles = useMemo(() => tilesOf(entry.word), [entry.word]);

  // Tile geometry follows the area's layout size (not affected by the mockup's 3D tilt).
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([e]) => {
      if (e) setBox({ w: e.contentRect.width, h: e.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // With reduced motion every word is shown assembled.
  useEffect(() => {
    if (reduceMotion) setPhase("done");
  }, [reduceMotion]);

  function advance() {
    onIndexChange((index + 1) % total);
    setRound((r) => r + 1);
    setPhase(reduceMotion ? "done" : "scatter");
  }

  // The loop: scatter → assemble → done (hold) → next word. Pauses off screen and, while the
  // finished word is hovered, before moving on.
  useEffect(() => {
    if (!inView) return;
    let ms: number;
    let next: () => void;
    if (phase === "scatter") {
      ms = startedRef.current ? T.scatter : startDelayMs;
      next = () => {
        if (!startedRef.current) onStarted();
        startedRef.current = true;
        setPhase("assemble");
      };
    } else if (phase === "assemble") {
      ms = T.assemble;
      next = () => setPhase("done");
    } else {
      if (hovered) return;
      ms = reduceMotion ? T.holdReduced : T.hold;
      next = advance;
    }
    const timer = window.setTimeout(next, ms);
    return () => window.clearTimeout(timer);
    // `advance`/`onStarted` only read the values listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round, index, inView, hovered, reduceMotion, startDelayMs]);

  const locked = phase !== "scatter";
  const completed = phase === "done" ? index + 1 : index;

  // Geometry: the longest word always fits in one row.
  const w = box?.w ?? 0;
  const h = box?.h ?? 0;
  const pad = Math.max(10, Math.round(w * 0.05));
  const gap = Math.max(3, Math.round(w * 0.014));
  const size = Math.max(
    0,
    Math.min(MAX_TILE_PX, (w - 2 * pad - gap * (SCRAMBLE_MAX_LETTERS - 1)) / SCRAMBLE_MAX_LETTERS),
  );
  const wordWidth = tiles.length * size + (tiles.length - 1) * gap;
  const startX = (w - wordWidth) / 2;
  const centerY = (h - size) / 2;

  function targetOf(slot: number) {
    if (locked || reduceMotion) {
      return { x: startX + slot * (size + gap), y: centerY, rotate: 0, opacity: 1 };
    }
    const r = random(index * 7919 + round * 104729 + slot * 31 + 1);
    return {
      x: pad + r() * (w - 2 * pad - size),
      y: 6 + r() * (h - 12 - size),
      rotate: -15 + r() * 30,
      opacity: 0.4,
    };
  }

  return (
    <div className="flex h-full flex-col gap-2.5">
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

      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold tracking-wider text-lingrow-subtle uppercase">
          {t("scramble")}
        </span>
        <motion.span
          aria-hidden
          className="rounded-full bg-lingrow-primary px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-lingrow-on-primary shadow-[0_0_12px_rgb(255_106_19/0.45)]"
          initial={false}
          animate={
            phase === "done"
              ? { opacity: 1, scale: reduceMotion ? 1 : [0.6, 1.25, 1] }
              : { opacity: 0.35, scale: 1 }
          }
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          +10 XP
        </motion.span>
      </div>

      <button
        ref={areaRef}
        type="button"
        disabled={!interactive}
        onClick={advance}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        aria-label={t("scrambleHint")}
        className={cn(
          "relative min-h-0 flex-1 cursor-pointer overflow-hidden rounded-xl border border-lingrow-border bg-lingrow-bg",
          landingFocus,
        )}
      >
        {/* Soft orange glow in the middle */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_50%,var(--color-lingrow-orange-soft),transparent_75%)]"
        />
        <span aria-hidden className={cn("absolute inset-0", !box && "opacity-0")}>
          {/* Luminous ring that pulses out once when the word locks */}
          <AnimatePresence>
            {phase === "done" && !reduceMotion && box && (
              <motion.span
                key={`ring-${round}`}
                className="pointer-events-none absolute top-0 left-0 rounded-2xl border-2 border-lingrow-primary/70 shadow-[0_0_28px_rgb(255_106_19/0.55)]"
                style={{
                  width: wordWidth + 16,
                  height: size + 16,
                  x: startX - 8,
                  y: centerY - 8,
                }}
                initial={{ opacity: 0.9, scale: 0.92 }}
                animate={{ opacity: 0, scale: 1.12 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {box &&
              tiles.map((tile) => {
                const target = targetOf(tile.slot);
                return (
                  <motion.span
                    // With reduced motion whole words cross-fade instead of sharing tiles.
                    key={reduceMotion ? `${index}-${tile.key}` : tile.key}
                    className="absolute top-0 left-0"
                    style={{ width: size, height: size }}
                    initial={{ ...target, opacity: 0, scale: reduceMotion ? 1 : 0.6 }}
                    animate={{ ...target, scale: 1 }}
                    exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.6 }}
                    transition={
                      reduceMotion
                        ? { duration: 0.35 }
                        : {
                            ...(locked ? { ...SNAP, delay: tile.slot * STAGGER_S } : DRIFT),
                            opacity: { duration: 0.35 },
                            scale: { duration: 0.3 },
                          }
                    }
                  >
                    <span
                      className={cn(
                        "group/tile relative grid size-full place-items-center rounded-[10px] border border-lingrow-border bg-lingrow-card leading-none font-extrabold text-white transition-transform duration-200",
                        phase === "done" && "hover:-translate-y-1",
                      )}
                      style={{ fontSize: size * 0.5 }}
                    >
                      {/* Navy border while scrambled */}
                      <span
                        className={cn(
                          "absolute -inset-px rounded-[10px] border border-lingrow-navy transition-opacity duration-300",
                          locked ? "opacity-0" : "opacity-100",
                        )}
                      />
                      {/* Orange flash as the letter locks in */}
                      <motion.span
                        className="absolute -inset-px rounded-[10px] border border-lingrow-primary bg-lingrow-primary/25"
                        initial={false}
                        animate={phase === "assemble" ? { opacity: [0, 1, 0] } : { opacity: 0 }}
                        transition={
                          phase === "assemble"
                            ? {
                                duration: 0.5,
                                times: [0, 0.3, 1],
                                delay: 0.3 + tile.slot * STAGGER_S,
                              }
                            : { duration: 0.2 }
                        }
                      />
                      {/* Orange border on hover */}
                      <span
                        className={cn(
                          "absolute -inset-px rounded-[10px] border border-lingrow-primary-hover opacity-0 transition-opacity duration-200",
                          phase === "done" && "group-hover/tile:opacity-100",
                        )}
                      />
                      <span className="relative">{tile.ch}</span>
                    </span>
                  </motion.span>
                );
              })}
          </AnimatePresence>
        </span>
      </button>

      <div aria-hidden className="relative h-8">
        <AnimatePresence>
          {phase === "done" && (
            <motion.p
              key={index}
              className="absolute inset-0 line-clamp-2 text-center text-[11px] leading-snug text-lingrow-text"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              {entry.meaning} ·{" "}
              <span className="text-lingrow-primary-hover">{entry.translation}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <p className="sr-only" aria-live="polite">
        {phase === "done" ? `${entry.word}: ${entry.meaning} · ${entry.translation}` : ""}
      </p>

      <div className="grid gap-1.5">
        <span className="text-[10px] text-lingrow-subtle tabular-nums">
          {t("wordOf", { current: index + 1, total })}
        </span>
        <div className="h-1.5 overflow-hidden rounded-full bg-lingrow-track">
          <motion.div
            className="h-full origin-left rounded-full bg-lingrow-primary"
            initial={false}
            animate={{ scaleX: completed / total }}
            transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
          />
        </div>
      </div>
    </div>
  );
}
