"use client";

import { Globe } from "lucide-react";

import { Select, type SelectOption } from "@/components/ui/select";
import { SET_LANGUAGES, SET_LANGUAGE_NAMES, type SetLanguage } from "@/lib/set-languages";
import { cn } from "@/lib/utils";

const RTL: ReadonlySet<SetLanguage> = new Set(["ar"]);

/** English and Uzbek names, so typing "russian" or "rus" finds "Русский". */
const SEARCH_ALIASES: Record<SetLanguage, readonly string[]> = {
  en: ["English", "ingliz"],
  uz: ["Uzbek", "o'zbek", "ozbek"],
  ru: ["Russian", "rus"],
  tr: ["Turkish", "turk"],
  de: ["German", "nemis"],
  fr: ["French", "fransuz"],
  es: ["Spanish", "ispan"],
  it: ["Italian", "italyan"],
  ko: ["Korean", "koreys"],
  ja: ["Japanese", "yapon"],
  zh: ["Chinese", "xitoy"],
  ar: ["Arabic", "arab"],
};

/**
 * Searchable set-language select: code badge + native name (in its own language and
 * direction). `allowAny` adds an "any language" first option (filters).
 */
export function LanguageSelect({
  label,
  value,
  onChange,
  allowAny,
  anyLabel,
  className,
}: {
  label: string;
  value: SetLanguage | "";
  onChange: (value: SetLanguage | "") => void;
  /** Adds an empty "any language" option (filters) */
  allowAny?: boolean;
  anyLabel?: string;
  className?: string;
}) {
  const options: SelectOption<SetLanguage | "">[] = [
    ...(allowAny
      ? [
          {
            value: "" as const,
            label: anyLabel ?? "",
            icon: Globe,
            dividerAfter: true,
            muted: true,
          },
        ]
      : []),
    ...SET_LANGUAGES.map((lang) => ({
      value: lang,
      label: SET_LANGUAGE_NAMES[lang],
      badge: lang,
      keywords: SEARCH_ALIASES[lang],
      lang,
      dir: RTL.has(lang) ? ("rtl" as const) : ("ltr" as const),
    })),
  ];
  return (
    <Select
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      searchable
      className={cn("sm:min-w-[200px]", className)}
    />
  );
}
