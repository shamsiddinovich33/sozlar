"use client";

import { ExploreLanguageFilter } from "@/components/explore/explore-language-filter";
import { SearchToolbar } from "@/components/library/search-toolbar";
import type { SetLanguage } from "@/lib/set-languages";
import type { ExploreSort } from "@/lib/validators/explore";
import { useTranslations } from "next-intl";

export function ExploreToolbar({
  q,
  sort,
  keep,
  term,
  def,
}: {
  q: string;
  sort: ExploreSort;
  term: SetLanguage | undefined;
  def: SetLanguage | undefined;
  /** Language filters to keep while searching */
  keep: Record<string, string>;
}) {
  const t = useTranslations("explore");
  const sorts = [
    { value: "popular", label: t("popular") },
    { value: "new", label: t("new") },
  ] as const;
  return (
    <SearchToolbar<ExploreSort>
      q={q}
      sort={sort}
      defaultSort="popular"
      sorts={sorts}
      placeholder={t("search")}
      keep={keep}
      filters={<ExploreLanguageFilter term={term} def={def} />}
    />
  );
}
