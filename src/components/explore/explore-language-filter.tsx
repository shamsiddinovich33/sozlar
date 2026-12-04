"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeftRight } from "lucide-react";

import { LanguageSelect } from "@/components/set-editor/language-select";
import type { SetLanguage } from "@/lib/set-languages";

/** Term / definition language filters for "Kashf etish"; kept in the URL with the search. */
export function ExploreLanguageFilter({
  term,
  def,
}: {
  term: SetLanguage | undefined;
  def: SetLanguage | undefined;
}) {
  const t = useTranslations("explore");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function update(values: Partial<Record<"term" | "def", SetLanguage | "">>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 lg:flex">
      <LanguageSelect
        label={t("termLang")}
        value={term ?? ""}
        onChange={(v) => update({ term: v })}
        allowAny
        anyLabel={t("anyLanguage")}
        className="lg:w-[200px]"
      />
      <button
        type="button"
        onClick={() => update({ term: def ?? "", def: term ?? "" })}
        disabled={!term && !def}
        aria-label={t("swapLanguages")}
        title={t("swapLanguages")}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border border-white/10 text-lingrow-text transition-colors hover:border-lingrow-primary/45 hover:text-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 lg:mb-1 lg:size-9"
      >
        <ArrowLeftRight className="size-4" aria-hidden />
      </button>
      <LanguageSelect
        label={t("definitionLang")}
        value={def ?? ""}
        onChange={(v) => update({ def: v })}
        allowAny
        anyLabel={t("anyLanguage")}
        className="lg:w-[200px]"
      />
    </div>
  );
}
