"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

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

  function update(key: "term" | "def", value: SetLanguage | "") {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:max-w-md">
      <LanguageSelect
        label={t("termLang")}
        value={term ?? ""}
        onChange={(v) => update("term", v)}
        allowAny
        anyLabel={t("anyLanguage")}
      />
      <LanguageSelect
        label={t("definitionLang")}
        value={def ?? ""}
        onChange={(v) => update("def", v)}
        allowAny
        anyLabel={t("anyLanguage")}
      />
    </div>
  );
}
