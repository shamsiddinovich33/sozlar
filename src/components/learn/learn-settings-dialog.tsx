"use client";

import { useId } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isQuestionMode, type QuestionMode } from "@/lib/learning";
import type { PromptSide } from "@/stores/learn-store";
import { useTranslations } from "next-intl";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promptSide: PromptSide;
  onPromptSideChange: (side: PromptSide) => void;
  questionMode: QuestionMode;
  onQuestionModeChange: (mode: QuestionMode) => void;
};

const QUESTION_MODE_OPTIONS: readonly QuestionMode[] = ["mixed", "choice", "typed"];

function Option({
  id,
  value,
  label,
  hint,
}: {
  id: string;
  value: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <RadioGroupItem value={value} id={`${id}-${value}`} className="mt-0.5" />
      <Label htmlFor={`${id}-${value}`} className="grid cursor-pointer gap-0.5 font-normal">
        <span>{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </Label>
    </div>
  );
}

export function LearnSettingsDialog({
  open,
  onOpenChange,
  promptSide,
  onPromptSideChange,
  questionMode,
  onQuestionModeChange,
}: Props) {
  const t = useTranslations("learn");
  const sideId = useId();
  const modeId = useId();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("settings")}</DialogTitle>
          <DialogDescription>{t("settingsText")}</DialogDescription>
        </DialogHeader>

        <fieldset className="grid gap-3">
          <legend id={modeId} className="mb-3 text-sm font-semibold">
            {t("questionType")}
          </legend>
          <RadioGroup
            aria-labelledby={modeId}
            value={questionMode}
            onValueChange={(v) => isQuestionMode(v) && onQuestionModeChange(v)}
          >
            {QUESTION_MODE_OPTIONS.map((mode) => (
              <Option
                key={mode}
                id={modeId}
                value={mode}
                label={t(`modes.${mode}.label`)}
                hint={t(`modes.${mode}.hint`)}
              />
            ))}
          </RadioGroup>
        </fieldset>

        <div aria-hidden className="border-t border-border/60" />

        <fieldset className="grid gap-3">
          <legend id={sideId} className="mb-3 text-sm font-semibold">
            {t("promptShows")}
          </legend>
          <RadioGroup
            aria-labelledby={sideId}
            value={promptSide}
            onValueChange={(v) => onPromptSideChange(v === "term" ? "term" : "definition")}
          >
            <Option id={sideId} value="definition" label={t("promptDefinition")} />
            <Option id={sideId} value="term" label={t("promptTerm")} />
          </RadioGroup>
        </fieldset>
      </DialogContent>
    </Dialog>
  );
}
