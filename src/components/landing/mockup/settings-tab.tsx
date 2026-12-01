"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";

import { landingFocus } from "@/components/landing/ui";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const GOALS = [10, 20, 30] as const;
const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "uz", label: "O'zbekcha" },
] as const;

/** Segmented control (radio group) used by the demo settings. */
function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg bg-white/5 p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            "cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold transition-colors",
            o.value === value
              ? "bg-lingrow-primary text-lingrow-on-primary"
              : "text-lingrow-text hover:text-white",
            landingFocus,
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Row({
  label,
  labelId,
  children,
}: {
  label: string;
  labelId: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg px-2 py-1 transition-colors hover:bg-white/[0.03]">
      <span id={labelId} className="text-xs text-white">
        {label}
      </span>
      {children}
    </div>
  );
}

const SWITCH =
  "h-5 w-9 data-[state=checked]:bg-lingrow-primary data-[state=unchecked]:bg-white/15 [&>span]:size-4 [&>span]:data-[state=checked]:translate-x-4";

/** Demo settings: everything works visually, nothing is saved. */
export function SettingsTab({ interactive }: { interactive: boolean }) {
  const t = useTranslations("landing.mockup");
  const id = useId();
  const [goal, setGoal] = useState<(typeof GOALS)[number]>(20);
  const [smart, setSmart] = useState(true);
  const [audio, setAudio] = useState(true);
  const [reminder, setReminder] = useState(false);
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]["value"]>("en");
  const disabled = !interactive;

  return (
    <div className="grid h-full content-start gap-1">
      <span className="mb-1.5 text-sm font-bold text-white">{t("settings")}</span>
      <Row label={t("dailyGoal")} labelId={`${id}-goal`}>
        <Segmented
          label={t("dailyGoal")}
          options={GOALS.map((g) => ({ value: g, label: t("goalWords", { count: g }) }))}
          value={goal}
          onChange={setGoal}
          disabled={disabled}
        />
      </Row>
      <Row label={t("smartReview")} labelId={`${id}-smart`}>
        <Switch
          checked={smart}
          onCheckedChange={setSmart}
          disabled={disabled}
          aria-labelledby={`${id}-smart`}
          className={SWITCH}
        />
      </Row>
      <Row label={t("audio")} labelId={`${id}-audio`}>
        <Switch
          checked={audio}
          onCheckedChange={setAudio}
          disabled={disabled}
          aria-labelledby={`${id}-audio`}
          className={SWITCH}
        />
      </Row>
      <Row label={t("reminder")} labelId={`${id}-reminder`}>
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "text-[11px] tabular-nums transition-colors",
              reminder ? "text-white" : "text-lingrow-subtle",
            )}
          >
            20:00
          </span>
          <Switch
            checked={reminder}
            onCheckedChange={setReminder}
            disabled={disabled}
            aria-labelledby={`${id}-reminder`}
            className={SWITCH}
          />
        </span>
      </Row>
      <Row label={t("language")} labelId={`${id}-lang`}>
        <Segmented
          label={t("language")}
          options={LANGUAGES}
          value={language}
          onChange={setLanguage}
          disabled={disabled}
        />
      </Row>
      <p className="mt-1.5 px-2 text-[11px] leading-snug text-lingrow-text">
        {t("settingsCaption")}
      </p>
    </div>
  );
}
