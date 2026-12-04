"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";

import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const SEARCH_DEBOUNCE_MS = 300;

type SearchToolbarProps<S extends string> = {
  q: string;
  sort: S;
  defaultSort: S;
  sorts: readonly { value: S; label: string }[];
  placeholder: string;
  /** Other URL params to keep while searching (e.g. the library tab) */
  keep?: Record<string, string>;
  /** Extra filters between the search box and the sort select (e.g. languages) */
  filters?: ReactNode;
};

/** Search box and sort select that keep the URL (and so the server-rendered results) in sync. */
export function SearchToolbar<S extends string>({
  q,
  sort,
  defaultSort,
  sorts,
  placeholder,
  keep,
  filters,
}: SearchToolbarProps<S>) {
  const t = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(q);
  const keepKey = JSON.stringify(keep ?? {});

  const navigate = useCallback(
    (nextQuery: string, nextSort: S) => {
      const params = new URLSearchParams(JSON.parse(keepKey) as Record<string, string>);
      if (nextQuery.trim()) params.set("q", nextQuery.trim());
      if (nextSort !== defaultSort) params.set("sort", nextSort);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, keepKey, defaultSort],
  );

  // Keep the URL in sync with the search box. Re-checks after every navigation, so a slow
  // earlier search that lands last can't leave stale results.
  useEffect(() => {
    if (query.trim() === q) return;
    const timer = setTimeout(() => navigate(query, sort), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, q, sort, navigate]);

  // Searching until the URL (and so the server-rendered results) matches the box.
  const isPending = query.trim() !== q;

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3",
        filters ? "lg:flex lg:items-end" : "sm:flex sm:items-end",
      )}
    >
      <div className={cn("relative min-w-0", filters ? "lg:flex-1" : "sm:flex-1")}>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-lingrow-subtle"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={100}
          className="h-11 w-full rounded-[10px] border border-white/10 bg-lingrow-bg-alt pr-10 pl-9 text-sm text-white transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-lingrow-muted hover:border-white/[0.18] focus:border-lingrow-primary focus:ring-[3px] focus:ring-lingrow-primary/20"
        />
        {isPending && (
          <Loader2
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-lingrow-subtle"
            aria-label={t("loading")}
          />
        )}
      </div>
      {filters}
      <Select
        label={t("sort")}
        value={sort}
        onChange={(next) => navigate(query, next)}
        options={sorts}
        className={filters ? "lg:w-44" : "sm:w-48"}
      />
    </div>
  );
}
