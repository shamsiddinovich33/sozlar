import { cn } from "@/lib/utils";

const DOT = {
  green: "bg-emerald-400",
  orange: "bg-lingrow-primary",
  muted: "bg-lingrow-muted",
} as const;

/** "● Mastered ........ 12" */
export function StatRow({
  tone,
  label,
  count,
}: {
  tone: keyof typeof DOT;
  label: string;
  count: number;
}) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", DOT[tone])} />
      <dt className="flex-1 text-lingrow-text">{label}</dt>
      <dd className="font-bold text-white tabular-nums">{count}</dd>
    </div>
  );
}
