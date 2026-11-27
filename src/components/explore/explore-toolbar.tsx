"use client";

import { SearchToolbar } from "@/components/library/search-toolbar";
import type { ExploreSort } from "@/lib/validators/explore";
import { useTranslations } from "next-intl";

export function ExploreToolbar({
  q,
  sort,
  keep,
}: {
  q: string;
  sort: ExploreSort;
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
    />
  );
}
