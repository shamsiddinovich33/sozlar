"use client";

import { SearchToolbar } from "@/components/library/search-toolbar";
import type { LibrarySort, LibraryTab } from "@/lib/validators/library";
import { useTranslations } from "next-intl";

export function LibraryToolbar({
  q,
  sort,
  tab,
}: {
  q: string;
  sort: LibrarySort;
  tab: LibraryTab;
}) {
  const t = useTranslations("library");
  const sorts = [
    { value: "recent", label: t("recent") },
    { value: "az", label: t("az") },
  ] as const;
  return (
    <SearchToolbar<LibrarySort>
      q={q}
      sort={sort}
      defaultSort="recent"
      sorts={sorts}
      placeholder={t("search")}
      keep={tab === "mine" ? {} : { tab }}
    />
  );
}
