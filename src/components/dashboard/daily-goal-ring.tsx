"use client";

import { useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Dialog, Popover } from "radix-ui";
import { Pencil } from "lucide-react";

import { ProgressRing } from "@/components/dashboard/progress-ring";
import { DailyGoalEditor } from "@/components/daily-goal/daily-goal-editor";
import { parseGoal, useDailyGoal } from "@/components/daily-goal/use-daily-goal";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

const panelClass =
  "rounded-[14px] border border-white/[0.08] bg-lingrow-card shadow-[0_16px_40px_rgb(0_0_0/0.45)] outline-none";

/**
 * The home-page daily-goal ring. The ring and "Change goal" open an editor (popover on
 * desktop, bottom sheet on phones); while editing, the ring previews the typed goal. Saving
 * uses the same function as the settings page.
 */
export function DailyGoalRing({
  practicedToday,
  initialGoal,
}: {
  practicedToday: number;
  initialGoal: number;
}) {
  const t = useTranslations("dashboard");
  const tp = useTranslations("profile");
  const tc = useTranslations("common");
  const mobile = useIsMobile();
  const { goal, save, saving } = useDailyGoal(initialGoal);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(String(initialGoal));
  const [celebrateKey, setCelebrateKey] = useState(0);
  const changeRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const parsed = parseGoal(draft);
  // Live preview while the editor is open; back to the saved goal on cancel.
  const shownGoal = open && parsed !== null ? parsed : goal;
  const reached = practicedToday >= shownGoal;
  const percent = shownGoal > 0 ? Math.min(100, Math.round((practicedToday / shownGoal) * 100)) : 0;

  function openEditor() {
    setDraft(String(goal));
    setOpen(true);
  }

  function cancel() {
    setOpen(false);
    setDraft(String(goal));
  }

  async function submit() {
    if (parsed === null || saving) return;
    setOpen(false);
    if (parsed === goal) return;
    const ok = await save(parsed);
    if (ok && practicedToday >= parsed) setCelebrateKey((k) => k + 1);
  }

  const titleId = "daily-goal-editor-title";
  const panel: ReactNode = (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className="grid gap-0.5">
        {mobile ? (
          <Dialog.Title id={titleId} className="text-base font-bold text-white">
            {tp("dailyGoal")}
          </Dialog.Title>
        ) : (
          <h2 id={titleId} className="text-base font-bold text-white">
            {tp("dailyGoal")}
          </h2>
        )}
        <p className="text-sm text-lingrow-subtle">{t("goalEditorText")}</p>
      </div>
      <DailyGoalEditor value={draft} onChange={setDraft} inputRef={inputRef} />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={cancel}
          className="inline-flex h-10 cursor-pointer items-center rounded-[10px] px-4 text-sm font-semibold text-lingrow-text transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
        >
          {tc("cancel")}
        </button>
        <button
          type="submit"
          disabled={parsed === null}
          className="inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-lingrow-primary px-5 text-sm font-bold text-lingrow-on-primary transition-[transform,background-color] duration-150 hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/[0.08] disabled:text-lingrow-subtle"
        >
          {tc("save")}
        </button>
      </div>
    </form>
  );

  const focusInput = (e: Event) => {
    e.preventDefault();
    inputRef.current?.focus();
    inputRef.current?.select();
  };
  const returnFocus = (e: Event) => {
    e.preventDefault();
    changeRef.current?.focus();
  };

  const ring = (
    <div className="relative">
      <ProgressRing
        done={practicedToday}
        goal={shownGoal}
        unit={t("words")}
        label={t("goalLabel", { done: practicedToday, goal: shownGoal })}
        celebrateKey={celebrateKey}
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={openEditor}
            aria-label={t("changeGoalTooltip")}
            className="group/ring absolute inset-0 cursor-pointer rounded-full transition-transform duration-150 hover:scale-[1.03] focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none motion-reduce:hover:scale-100"
          >
            <span
              aria-hidden
              className="absolute top-1 right-1 grid size-7 place-items-center rounded-full border border-white/10 bg-lingrow-card text-lingrow-primary-hover opacity-0 transition-opacity duration-150 group-hover/ring:opacity-100 group-focus-visible/ring:opacity-100"
            >
              <Pencil className="size-3.5" />
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">{t("changeGoalTooltip")}</TooltipContent>
      </Tooltip>
    </div>
  );

  return (
    <div className="grid justify-items-center gap-2">
      {mobile ? (
        <Dialog.Root open={open} onOpenChange={(next) => (next ? openEditor() : cancel())}>
          {ring}
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <Dialog.Content
              aria-describedby={undefined}
              aria-modal="true"
              onOpenAutoFocus={focusInput}
              onCloseAutoFocus={returnFocus}
              className={cn(
                panelClass,
                "fixed inset-x-0 bottom-0 z-50 rounded-b-none px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
              )}
            >
              <span aria-hidden className="mx-auto mb-4 block h-1 w-10 rounded-full bg-white/20" />
              {panel}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      ) : (
        <Popover.Root modal open={open} onOpenChange={(next) => (next ? openEditor() : cancel())}>
          <Popover.Anchor asChild>{ring}</Popover.Anchor>
          <Popover.Portal>
            <Popover.Content
              side="bottom"
              align="end"
              sideOffset={10}
              collisionPadding={12}
              aria-labelledby={titleId}
              onOpenAutoFocus={focusInput}
              onCloseAutoFocus={returnFocus}
              className={cn(
                panelClass,
                "z-50 w-[300px] origin-[var(--radix-popover-content-transform-origin)] p-4 duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96",
              )}
            >
              {panel}
              <Popover.Arrow className="fill-lingrow-card" width={14} height={7} />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
      <span
        className={reached ? "text-xs font-semibold text-emerald-400" : "text-xs text-lingrow-text"}
      >
        {reached ? t("goalDone") : t("goalPercent", { percent })}
      </span>
      <button
        ref={changeRef}
        type="button"
        onClick={openEditor}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="cursor-pointer rounded-md text-xs font-semibold text-lingrow-primary-hover underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
      >
        {t("changeGoal")}
      </button>
    </div>
  );
}
