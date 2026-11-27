"use client";

import { useId } from "react";

import { SET_LANGUAGES, SET_LANGUAGE_NAMES, type SetLanguage } from "@/lib/set-languages";

/** A labelled native select of set languages (names are shown in their own language). */
export function LanguageSelect({
  label,
  value,
  onChange,
  allowAny,
  anyLabel,
}: {
  label: string;
  value: SetLanguage | "";
  onChange: (value: SetLanguage | "") => void;
  /** Adds an empty "any language" option (filters) */
  allowAny?: boolean;
  anyLabel?: string;
}) {
  const id = useId();
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-muted-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => {
          const next = SET_LANGUAGES.find((l) => l === e.target.value);
          onChange(next ?? "");
        }}
        className="h-11 w-full cursor-pointer rounded-lg border-2 border-input bg-secondary px-3 text-sm font-semibold text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
      >
        {allowAny && <option value="">{anyLabel}</option>}
        {SET_LANGUAGES.map((lang) => (
          <option key={lang} value={lang} lang={lang}>
            {SET_LANGUAGE_NAMES[lang]}
          </option>
        ))}
      </select>
    </div>
  );
}
