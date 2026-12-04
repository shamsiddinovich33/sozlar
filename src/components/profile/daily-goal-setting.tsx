"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { DailyGoalEditor } from "@/components/daily-goal/daily-goal-editor";
import { parseGoal, useDailyGoal } from "@/components/daily-goal/use-daily-goal";
import { saveButtonClass } from "@/components/profile/profile-form";
import { Button } from "@/components/ui/button";

/** Daily goal in the settings: the shared editor and the shared save (same as the home page). */
export function DailyGoalSetting({ initial }: { initial: number }) {
  const t = useTranslations("profile");
  const tc = useTranslations("common");
  const { goal, save, saving } = useDailyGoal(initial);
  const [draft, setDraft] = useState(String(initial));
  const parsed = parseGoal(draft);
  const changed = parsed !== null && parsed !== goal;

  // Follow a goal saved elsewhere (e.g. from the home page).
  useEffect(() => setDraft(String(goal)), [goal]);

  return (
    <form
      className="grid gap-4 sm:max-w-md"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (changed && parsed !== null) void save(parsed);
      }}
    >
      <DailyGoalEditor value={draft} onChange={setDraft} disabled={saving} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!changed || saving} className={saveButtonClass}>
          {saving && <Loader2 className="animate-spin" aria-hidden />}
          {tc("save")}
        </Button>
        <span className="text-sm text-lingrow-text" aria-live="polite">
          {t("dailyGoalCurrent", { count: goal })}
        </span>
      </div>
    </form>
  );
}
