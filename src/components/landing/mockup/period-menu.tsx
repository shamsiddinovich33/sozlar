"use client";

import { useTranslations } from "next-intl";
import { Check, ChevronDown } from "lucide-react";

import { STATS_PERIODS, type StatsPeriod } from "@/components/landing/mockup/mockup-data";
import { landingFocus } from "@/components/landing/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const PERIOD_LABEL = { "7": "last7", "30": "last30", "90": "last90" } as const;

/** "Last 30 days ⌄" dropdown of the demo statistics. */
export function PeriodMenu({
  period,
  onChange,
}: {
  period: StatsPeriod;
  onChange: (period: StatsPeriod) => void;
}) {
  const t = useTranslations("landing.mockup");
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${t("period")}: ${t(PERIOD_LABEL[period])}`}
        className={cn(
          "group/trigger inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-[11px] whitespace-nowrap text-lingrow-text transition-colors hover:border-white/25 hover:text-white data-[state=open]:border-lingrow-primary/50",
          landingFocus,
        )}
      >
        {t(PERIOD_LABEL[period])}
        <ChevronDown
          className="size-3 transition-transform group-data-[state=open]/trigger:rotate-180"
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-40 border-white/10 bg-lingrow-card text-white"
      >
        {STATS_PERIODS.map((p) => (
          <DropdownMenuItem
            key={p}
            onSelect={() => onChange(p)}
            className="text-xs focus:bg-white/10 focus:text-white"
          >
            <Check
              className={cn("size-3.5", p === period ? "opacity-100" : "opacity-0")}
              aria-hidden
            />
            {t(PERIOD_LABEL[p])}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
