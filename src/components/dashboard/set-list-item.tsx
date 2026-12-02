import Link from "next/link";
import { useTranslations } from "next-intl";
import { BookOpen, CheckCircle2, ChevronRight, Globe, KeyRound, Lock } from "lucide-react";

import type { ProgressSet } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const VISIBILITY_ICON = { PUBLIC: Globe, PRIVATE: Lock, PASSWORD: KeyRound } as const;

/** Row of the "Recent sets" list; the whole row opens the set. */
export function SetListItem({ set }: { set: ProgressSet }) {
  const t = useTranslations("dashboard");
  const tv = useTranslations("visibility");
  const tc = useTranslations("common");
  const mastered = set.cardCount > 0 && set.masteredCount >= set.cardCount;
  const VisibilityIcon = VISIBILITY_ICON[set.visibility];
  return (
    <li>
      <Link
        href={`/sets/${set.id}`}
        className="group flex items-center gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-white/[0.03] focus-visible:bg-white/[0.04] focus-visible:outline-none sm:px-5"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-lingrow-navy/40 text-[#93b4ff]">
          <BookOpen className="size-5" aria-hidden />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-semibold text-white">{set.title}</span>
            <span className="shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-lingrow-text">
              {tc("terms", { count: set.cardCount })}
            </span>
          </span>
          <span className="flex items-center gap-1 text-xs text-lingrow-text">
            <VisibilityIcon className="size-3.5" aria-hidden />
            {tv(set.visibility)}
          </span>
        </span>
        <span
          className={cn(
            "hidden shrink-0 items-center gap-1.5 text-sm font-semibold tabular-nums sm:flex",
            mastered ? "text-emerald-400" : "text-lingrow-text",
          )}
        >
          {mastered && <CheckCircle2 className="size-4" aria-hidden />}
          {t("masteredPercent", { percent: set.progressPercent })}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-lingrow-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none"
          aria-hidden
        />
      </Link>
    </li>
  );
}
