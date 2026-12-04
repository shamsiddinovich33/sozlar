"use client";

import { useId, type Ref } from "react";
import { useTranslations } from "next-intl";
import { Minus, Plus } from "lucide-react";

import { clampGoal, parseGoal } from "@/components/daily-goal/use-daily-goal";
import { useRadioKeys } from "@/hooks/use-radio-keys";
import {
  DAILY_GOAL_DEFAULT,
  DAILY_GOAL_MAX,
  DAILY_GOAL_MIN,
  DAILY_GOAL_PRESETS,
} from "@/lib/daily-goal";
import { cn } from "@/lib/utils";

const STEP = 5;

const stepButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border border-white/10 bg-lingrow-bg-alt text-white transition-colors hover:border-lingrow-primary/45 hover:text-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/**
 * Daily-goal picker: preset chips (10/20/30/50), a − / + stepper (±5, ±1 with Shift) with a
 * typed number, and the 1–500 hint (red when invalid). Controlled through the typed text.
 */
export function DailyGoalEditor({
  value,
  onChange,
  inputRef,
  disabled = false,
}: {
  /** The typed text (may be invalid while editing) */
  value: string;
  onChange: (value: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  disabled?: boolean;
}) {
  const t = useTranslations("profile");
  const id = useId();
  const parsed = parseGoal(value);
  const invalid = parsed === null;
  const presets = DAILY_GOAL_PRESETS.map(String);
  const selectedPreset = presets.includes(String(parsed)) ? String(parsed) : "";
  const { onKeyDown, setRef } = useRadioKeys(presets, selectedPreset || presets[0]!, onChange);

  function step(direction: 1 | -1, fine: boolean) {
    const base = parsed ?? DAILY_GOAL_DEFAULT;
    onChange(String(clampGoal(base + direction * (fine ? 1 : STEP))));
  }

  return (
    <div className="grid gap-4">
      <div
        role="radiogroup"
        aria-label={t("goalPresets")}
        onKeyDown={onKeyDown}
        className="grid grid-cols-4 gap-2"
      >
        {presets.map((preset, i) => {
          const selected = preset === selectedPreset;
          return (
            <button
              key={preset}
              ref={setRef(i)}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected || (!selectedPreset && i === 0) ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(preset)}
              className={cn(
                "h-9 cursor-pointer rounded-[10px] border text-sm font-semibold tabular-nums transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none",
                selected
                  ? "border-lingrow-primary bg-lingrow-primary/[0.12] text-white"
                  : "border-white/10 text-lingrow-text hover:border-white/25 hover:text-white",
              )}
            >
              {preset}
            </button>
          );
        })}
      </div>

      <div className="grid gap-1.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={t("decreaseGoal")}
            disabled={disabled || parsed === DAILY_GOAL_MIN}
            onClick={(e) => step(-1, e.shiftKey)}
            className={stepButton}
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <div className="grid min-w-0 flex-1 justify-items-center">
            <input
              ref={inputRef}
              id={`${id}-input`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={3}
              value={value}
              disabled={disabled}
              aria-label={t("dailyGoal")}
              aria-invalid={invalid}
              aria-describedby={`${id}-hint`}
              onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 3))}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  step(e.key === "ArrowUp" ? 1 : -1, !e.shiftKey);
                }
              }}
              className={cn(
                "h-12 w-full min-w-0 rounded-[10px] border bg-lingrow-bg-alt text-center text-[28px] leading-none font-bold text-white tabular-nums transition-[border-color,box-shadow] duration-150 outline-none focus:ring-[3px]",
                invalid
                  ? "border-red-400 focus:ring-red-400/20"
                  : "border-white/10 hover:border-white/[0.18] focus:border-lingrow-primary focus:ring-lingrow-primary/20",
              )}
            />
            <span className="mt-1 text-xs text-lingrow-text">{t("goalUnit")}</span>
          </div>
          <button
            type="button"
            aria-label={t("increaseGoal")}
            disabled={disabled || parsed === DAILY_GOAL_MAX}
            onClick={(e) => step(1, e.shiftKey)}
            className={stepButton}
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <p
          id={`${id}-hint`}
          className={cn("text-center text-xs", invalid ? "text-red-400" : "text-lingrow-subtle")}
        >
          {t("dailyGoalRangeHint", { min: DAILY_GOAL_MIN, max: DAILY_GOAL_MAX })}
        </p>
      </div>
    </div>
  );
}
