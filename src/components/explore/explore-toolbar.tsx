"use client";

import { SearchToolbar } from "@/components/library/search-toolbar";
import type { ExploreSort } from "@/lib/validators/explore";

const SORTS = [
  { value: "popular", label: "Ommabop" },
  { value: "new", label: "Yangi" },
] as const;

export function ExploreToolbar({ q, sort }: { q: string; sort: ExploreSort }) {
  return (
    <SearchToolbar<ExploreSort>
      q={q}
      sort={sort}
      defaultSort="popular"
      sorts={SORTS}
      placeholder="To'plam yoki so'z qidirish"
    />
  );
}
