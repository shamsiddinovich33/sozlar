"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import { Dialog } from "radix-ui";
import { Check, Keyboard, ListChecks, Shuffle, X } from "lucide-react";

import { OptionCardGroup, type OptionCardItem } from "@/components/learn/resume/option-card";
import { SegmentedControl } from "@/components/learn/resume/segmented-control";
import type { QuestionMode } from "@/lib/learning";
import type { LearnCard, PromptSide } from "@/stores/learn-store";

const SAVED_MS = 1500;
const SWIPE_CLOSE_PX = 100;

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

/**
 * Learn-session settings: a drawer from the right on desktop, a bottom sheet (swipe down to
 * close) on phones. Every change applies at once through the existing handlers; a short
 * "Saved" note confirms it.
 */
export function SettingsDrawer({
  open,
  onOpenChange,
  promptSide,
  onPromptSideChange,
  questionMode,
  onQuestionModeChange,
  example,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promptSide: PromptSide;
  onPromptSideChange: (side: PromptSide) => void;
  questionMode: QuestionMode;
  onQuestionModeChange: (mode: QuestionMode) => void;
  /** A card of this set for the live preview */
  example?: LearnCard;
}) {
  const t = useTranslations("learn");
  const tc = useTranslations("common");
  const reduceMotion = useReducedMotion();
  const mobile = useIsMobile();
  const dragControls = useDragControls();
  const typeId = useId();
  const sideId = useId();
  const [savedAt, setSavedAt] = useState(0);
  // Where focus goes back to on close (the button or pill that opened the drawer).
  const openerRef = useRef<HTMLElement | null>(null);
  if (open && !openerRef.current && typeof document !== "undefined") {
    openerRef.current = document.activeElement as HTMLElement | null;
  }
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(savedTimer.current), []);

  function flashSaved() {
    clearTimeout(savedTimer.current);
    setSavedAt(Date.now());
    savedTimer.current = setTimeout(() => setSavedAt(0), SAVED_MS);
  }

  const modeItems: OptionCardItem<QuestionMode>[] = [
    {
      value: "mixed",
      icon: Shuffle,
      title: t("modes.mixed.label"),
      description: t("modes.mixed.hint"),
    },
    {
      value: "choice",
      icon: ListChecks,
      title: t("modes.choice.label"),
      description: t("modes.choice.hint"),
    },
    {
      value: "typed",
      icon: Keyboard,
      title: t("modes.typed.label"),
      description: t("modes.typed.hint"),
    },
  ];
  const sideOptions = [
    { value: "definition" as const, label: t("dirDefinition") },
    { value: "term" as const, label: t("dirTerm") },
  ];
  const prompt = example ? (promptSide === "definition" ? example.definition : example.term) : null;

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.y > SWIPE_CLOSE_PX || info.velocity.y > 600) onOpenChange(false);
  }

  const panelMotion = mobile
    ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } }
    : { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              aria-describedby={undefined}
              aria-modal="true"
              onCloseAutoFocus={(e) => {
                const opener = openerRef.current;
                openerRef.current = null;
                if (opener && document.contains(opener)) {
                  e.preventDefault();
                  opener.focus();
                }
              }}
            >
              <motion.div
                {...(reduceMotion
                  ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
                  : panelMotion)}
                transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
                drag={mobile && !reduceMotion ? "y" : false}
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={onDragEnd}
                className={
                  mobile
                    ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-2xl border-t border-white/[0.08] bg-lingrow-card shadow-[0_-16px_40px_rgb(0_0_0/0.45)] outline-none"
                    : "fixed inset-y-0 right-0 z-50 flex w-[380px] max-w-full flex-col rounded-l-2xl border-l border-white/[0.08] bg-lingrow-card shadow-[-16px_0_40px_rgb(0_0_0/0.45)] outline-none"
                }
              >
                {/* Handle and header start the swipe-down on phones (the list keeps scrolling) */}
                <div
                  className={mobile ? "touch-none" : undefined}
                  onPointerDown={(e) => mobile && dragControls.start(e)}
                >
                  {mobile && (
                    <span
                      aria-hidden
                      className="mx-auto mt-2.5 block h-1 w-10 shrink-0 rounded-full bg-white/20"
                    />
                  )}
                  <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
                    <div className="grid gap-1">
                      <Dialog.Title className="text-lg font-bold text-white">
                        {t("sessionSettings")}
                      </Dialog.Title>
                      <p className="text-sm text-lingrow-text">{t("settingsText")}</p>
                    </div>
                    <Dialog.Close
                      className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-lingrow-text transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
                      aria-label={tc("close")}
                    >
                      <X className="size-4" aria-hidden />
                    </Dialog.Close>
                  </div>
                </div>

                <div className="grid flex-1 content-start gap-6 overflow-y-auto overscroll-contain px-5 pb-5">
                  <section className="grid gap-2.5">
                    <h3 id={typeId} className="text-sm font-semibold text-white">
                      {t("questionType")}
                    </h3>
                    <OptionCardGroup
                      labelledBy={typeId}
                      items={modeItems}
                      value={questionMode}
                      onChange={(mode) => {
                        if (mode === questionMode) return;
                        onQuestionModeChange(mode);
                        flashSaved();
                      }}
                    />
                  </section>

                  <section className="grid gap-2.5">
                    <h3 id={sideId} className="text-sm font-semibold text-white">
                      {t("promptShows")}
                    </h3>
                    <SegmentedControl
                      labelledBy={sideId}
                      options={sideOptions}
                      value={promptSide}
                      onChange={(side) => {
                        if (side === promptSide) return;
                        onPromptSideChange(side);
                        flashSaved();
                      }}
                    />
                    {prompt && (
                      <p className="flex min-w-0 items-center gap-2 rounded-lg bg-lingrow-bg-alt px-3 py-2 text-xs text-lingrow-text">
                        <span className="shrink-0 font-semibold tracking-wide text-lingrow-subtle uppercase">
                          {t("preview")}
                        </span>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={promptSide}
                            className="min-w-0 truncate text-white"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.12 }}
                          >
                            {prompt} <span className="text-lingrow-primary-hover">→ ?</span>
                          </motion.span>
                        </AnimatePresence>
                      </p>
                    )}
                  </section>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <span role="status" className="min-h-5 text-sm">
                    <AnimatePresence>
                      {savedAt > 0 && (
                        <motion.span
                          key={savedAt}
                          className="inline-flex items-center gap-1 font-semibold text-emerald-400"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          {t("saved")}
                          <Check className="size-4" aria-hidden />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  <Dialog.Close className="inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-lingrow-primary px-5 text-sm font-bold text-lingrow-on-primary transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.98] motion-reduce:hover:translate-y-0">
                    {t("done")}
                  </Dialog.Close>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
