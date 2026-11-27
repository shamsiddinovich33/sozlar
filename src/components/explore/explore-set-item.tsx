import Link from "next/link";
import { Bookmark, Copy } from "lucide-react";

import { SetMeta } from "@/components/sets/set-meta";
import type { ExploreSet } from "@/types/sets";
import { useTranslations } from "next-intl";
import { SET_LANGUAGE_NAMES } from "@/lib/set-languages";

export function ExploreSetItem({ set }: { set: ExploreSet }) {
  const t = useTranslations("explore");
  return (
    <li className="animate-in duration-200 fade-in-0 slide-in-from-bottom-1">
      <Link
        href={`/sets/${set.id}`}
        className="group grid h-full gap-2 rounded-xl bg-card p-4 shadow-sm ring-2 ring-transparent transition-all duration-150 hover:ring-brand/60 focus-visible:ring-ring focus-visible:outline-none sm:px-5"
      >
        <span className="truncate text-lg font-semibold">{set.title}</span>
        <span className="text-xs font-semibold text-brand-text">
          {SET_LANGUAGE_NAMES[set.langs.term]} → {SET_LANGUAGE_NAMES[set.langs.definition]}
        </span>
        {set.description && (
          <span className="line-clamp-2 text-sm text-muted-foreground">{set.description}</span>
        )}
        <span className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <SetMeta cardCount={set.cardCount} owner={set.owner} />
          {(set.savedCount > 0 || set.copyCount > 0) && (
            <span className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
              {set.savedCount > 0 && (
                <span className="flex items-center gap-1" title={t("savedBy")}>
                  <Bookmark className="size-3.5" aria-hidden />
                  <span className="sr-only">{t("savedBySr")}</span>
                  {set.savedCount}
                </span>
              )}
              {set.copyCount > 0 && (
                <span className="flex items-center gap-1" title={t("copiedBy")}>
                  <Copy className="size-3.5" aria-hidden />
                  <span className="sr-only">{t("copiedBySr")}</span>
                  {set.copyCount}
                </span>
              )}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
