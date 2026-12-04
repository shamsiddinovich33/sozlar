"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { setDailyGoal } from "@/app/(app)/profile/actions";
import { useMessage } from "@/i18n/use-message";
import { DAILY_GOAL_MAX, DAILY_GOAL_MIN } from "@/lib/daily-goal";
import { dailyGoalSchema } from "@/lib/validators/profile";

export function clampGoal(n: number): number {
  return Math.min(DAILY_GOAL_MAX, Math.max(DAILY_GOAL_MIN, Math.round(n)));
}

/** The typed goal as a number, or null when it is not a whole number from 1 to 500. */
export function parseGoal(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null;
  const parsed = dailyGoalSchema.safeParse({ dailyGoal: Number(text) });
  return parsed.success ? parsed.data.dailyGoal : null;
}

/**
 * The user's daily goal and the one save function used by the home page and the settings:
 * optimistic update, the existing `setDailyGoal` action, rollback and a toast on error, then a
 * refresh so every page shows the stored value.
 */
export function useDailyGoal(initial: number) {
  const t = useTranslations("profile");
  const message = useMessage();
  const router = useRouter();
  const [goal, setGoal] = useState(initial);
  const [saving, setSaving] = useState(false);

  // A refresh (or the other page saving) brings a new server value.
  useEffect(() => setGoal(initial), [initial]);

  async function save(next: number): Promise<boolean> {
    const previous = goal;
    setGoal(next);
    setSaving(true);
    const result = await setDailyGoal({ dailyGoal: next });
    setSaving(false);
    if (!result.ok) {
      setGoal(previous);
      toast.error(message(result.error));
      return false;
    }
    toast.success(t("dailyGoalSaved", { count: result.data }));
    router.refresh();
    return true;
  }

  return { goal, save, saving };
}
