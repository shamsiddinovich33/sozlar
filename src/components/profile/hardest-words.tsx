"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { ProfileStats } from "@/lib/queries/profile";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const VISIBLE = 5;

/**
 * The words the user gets wrong most often: top five, with a toggle for the rest. "Practice"
 * opens Learn mode of the word's set (Learn works per set, so there is no cross-set list).
 */
export function HardestWords({ words }: { words: ProfileStats["hardest"] }) {
  const t = useTranslations("profile");
  const listId = useId();
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? words : words.slice(0, VISIBLE);

  return (
    <section aria-labelledby="hardest-title" className="grid gap-3">
      <div className="flex items-center gap-2">
        <h2 id="hardest-title" className="text-lg font-bold text-white">
          {t("hardest")}
        </h2>
        {words.length > 0 && (
          <span className="rounded-full bg-lingrow-orange-soft px-2 py-0.5 text-xs font-semibold text-lingrow-primary-hover">
            {t("topCount", { count: Math.min(VISIBLE, words.length) })}
          </span>
        )}
      </div>
      {words.length === 0 ? (
        <Card className="p-6 text-center text-sm text-lingrow-text">{t("noHardest")}</Card>
      ) : (
        <Card className="overflow-hidden">
          <ol id={listId} className="divide-y divide-white/[0.06]">
            {shown.map((w, i) => (
              <li
                key={w.cardId}
                className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[2rem_minmax(0,1fr)_auto_auto] sm:px-5"
              >
                <span className="text-sm font-bold text-lingrow-primary-hover tabular-nums">
                  #{i + 1}
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="truncate font-semibold text-white">
                    {w.term} <span className="font-normal text-lingrow-text">— {w.definition}</span>
                  </span>
                  <Link
                    href={`/sets/${w.setId}`}
                    className="truncate text-xs text-lingrow-subtle hover:text-white hover:underline"
                  >
                    {w.setTitle}
                  </Link>
                </span>
                <span className="text-right text-sm whitespace-nowrap">
                  <span className="font-semibold text-red-400">
                    {t("errorRate", { percent: Math.round(w.errorRate * 100) })}
                  </span>
                  <span className="block text-xs text-lingrow-subtle">
                    {t("mistakes", { count: w.wrongCount })}
                  </span>
                </span>
                <Link
                  href={`/sets/${w.setId}/learn`}
                  aria-label={t("practiceLabel", { title: w.setTitle })}
                  className="col-span-3 inline-flex h-8 items-center justify-center rounded-lg border border-white/[0.15] px-3 text-xs font-semibold text-white transition-colors hover:border-lingrow-primary hover:text-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none sm:col-span-1"
                >
                  {t("practice")}
                </Link>
              </li>
            ))}
          </ol>
          {words.length > VISIBLE && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => setExpanded((e) => !e)}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-white/[0.06] py-3 text-sm font-semibold text-lingrow-primary-hover transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.04] focus-visible:outline-none"
            >
              {expanded ? t("showLess") : t("showAll", { count: words.length })}
              <ChevronDown
                className={cn("size-4 transition-transform", expanded && "rotate-180")}
                aria-hidden
              />
            </button>
          )}
        </Card>
      )}
    </section>
  );
}
