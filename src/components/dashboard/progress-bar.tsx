"use client";

import { useMounted } from "@/components/dashboard/use-mounted";
import { cn } from "@/lib/utils";

/**
 * Thin progress bar (orange on navy; green when `complete`). It grows from 0 to its value
 * after the first render (transform only; instant with reduced motion).
 */
export function ProgressBar({
  value,
  label,
  complete = false,
  className,
}: {
  /** 0–100 */
  value: number;
  /** Accessible name */
  label: string;
  complete?: boolean;
  className?: string;
}) {
  const mounted = useMounted();
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn("h-1.5 overflow-hidden rounded-full bg-lingrow-track", className)}
    >
      <div
        className={cn(
          "h-full origin-left rounded-full transition-transform duration-700 ease-out motion-reduce:transition-none",
          complete ? "bg-emerald-400" : "bg-lingrow-primary",
        )}
        style={{ transform: `scaleX(${mounted ? clamped / 100 : 0})` }}
      />
    </div>
  );
}
