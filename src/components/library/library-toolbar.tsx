"use client";

import { SearchToolbar } from "@/components/library/search-toolbar";
import type { LibrarySort, LibraryTab } from "@/lib/validators/library";

const SORTS = [
  { value: "recent", label: "Oxirgi" },
  { value: "az", label: "A–Z" },
] as const;

export function LibraryToolbar({
  q,
  sort,
  tab,
}: {
  q: string;
  sort: LibrarySort;
  tab: LibraryTab;
}) {
  return (
    <SearchToolbar<LibrarySort>
      q={q}
      sort={sort}
      defaultSort="recent"
      sorts={SORTS}
      placeholder="To'plamlarni qidirish"
      keep={tab === "mine" ? {} : { tab }}
    />
  );
}
