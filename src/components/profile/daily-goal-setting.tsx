"use client";

import { useId, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

import { setDailyGoal } from "@/app/(app)/profile/actions";
import { useRadioKeys } from "@/hooks/use-radio-keys";
import { useMessage } from "@/i18n/use-message";
import { DAILY_GOAL_MAX, DAILY_GOAL_MIN, DAILY_GOAL_PRESETS } from "@/lib/daily-goal";
import { dailyGoalSchema } from "@/lib/validators/profile";
import { cn } from "@/lib/utils";

type Choice = `${(typeof DAILY_GOAL_PRESETS)[number]}` | "custom";
const PRESET_CHOICES = DAILY_GOAL_PRESETS.map((n) => `${n}` as Choice);
const CHOICES: readonly Choice[] = [...PRESET_CHOICES, "custom"];

const chipClass =
  "inline-flex h-10 min-w-20 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border px-4 text-sm font-semibold transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60";

/**
 * Daily goal in the profile settings: one tap on a preset (10/20/30/50 words) saves it; "Custom"
 * opens a number field for any goal from 1 to 500.
 */
export function DailyGoalSetting({ initial }: { initial: number }) {
  const t = useTranslations("profile");
  const tc = useTranslations("common");
  const message = useMessage();
  const groupLabelId = useId();
  const inputId = useId();
  const errorId = useId();
  const [goal, setGoal] = useState(initial);
  const [choice, setChoice] = useState<Choice>(
    PRESET_CHOICES.includes(`${initial}` as Choice) ? (`${initial}` as Choice) : "custom",
  );
  const [draft, setDraft] = useState(String(initial));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save(value: number) {
    const parsed = dailyGoalSchema.safeParse({ dailyGoal: value });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "errors.invalid");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await setDailyGoal(parsed.data);
      if (!result.ok) {
        toast.error(message(result.error));
        return;
      }
      setGoal(result.data);
      toast.success(t("dailyGoalSaved", { count: result.data }));
    });
  }

  function pick(next: Choice) {
    setChoice(next);
    if (next === "custom") {
      setDraft(String(goal));
      return;
    }
    if (Number(next) !== goal) save(Number(next));
  }

  const { onKeyDown, setRef } = useRadioKeys(CHOICES, choice, pick);

  return (
    <div className="grid gap-4">
      <div
        role="radiogroup"
        aria-labelledby={groupLabelId}
        onKeyDown={onKeyDown}
        className="flex flex-wrap gap-2"
      >
        <span id={groupLabelId} className="sr-only">
          {t("dailyGoal")}
        </span>
        {CHOICES.map((c, i) => {
          const selected = c === choice;
          return (
            <button
              key={c}
              ref={setRef(i)}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              disabled={pending}
              onClick={() => pick(c)}
              className={cn(
                chipClass,
                selected
                  ? "border-lingrow-primary bg-lingrow-primary/[0.12] text-white"
                  : "border-white/10 text-lingrow-text hover:border-white/25 hover:text-white",
              )}
            >
              {c === "custom" ? (
                <>
                  <Pencil className="size-3.5" aria-hidden />
                  {t("dailyGoalCustom")}
                </>
              ) : (
                t("dailyGoalWords", { count: Number(c) })
              )}
            </button>
          );
        })}
      </div>

      {choice === "custom" && (
        <form
          className="grid gap-1.5 sm:max-w-sm"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save(draft.trim() === "" ? Number.NaN : Number(draft));
          }}
        >
          <label htmlFor={inputId} className="text-sm font-medium text-slate-200">
            {t("dailyGoalInput")}
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={DAILY_GOAL_MIN}
              max={DAILY_GOAL_MAX}
              step={1}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setError(null);
              }}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              autoFocus
              className="h-10 w-full min-w-0 rounded-[10px] border border-white/10 bg-lingrow-bg-alt px-3 text-sm text-white tabular-nums transition-[border-color,box-shadow] duration-150 outline-none hover:border-white/[0.18] focus:border-lingrow-primary focus:ring-[3px] focus:ring-lingrow-primary/20 aria-invalid:border-red-400"
            />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-lingrow-primary px-4 text-sm font-bold text-lingrow-on-primary transition-colors hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none disabled:opacity-70"
            >
              {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {tc("save")}
            </button>
          </div>
          {error ? (
            <p id={errorId} role="alert" className="text-xs font-medium text-red-400">
              {message(error)}
            </p>
          ) : (
            <p className="text-xs text-lingrow-subtle">
              {t("dailyGoalRangeHint", { min: DAILY_GOAL_MIN, max: DAILY_GOAL_MAX })}
            </p>
          )}
        </form>
      )}

      <p className="text-sm text-lingrow-text" aria-live="polite">
        {t("dailyGoalCurrent", { count: goal })}
      </p>
    </div>
  );
}
