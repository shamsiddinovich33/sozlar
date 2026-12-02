import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Navy dashboard card; `interactive` adds the orange hover border and a 2px lift. */
export function Card({
  interactive = false,
  className,
  ...props
}: ComponentProps<"div"> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-lingrow-border bg-lingrow-card",
        interactive &&
          "transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-lingrow-primary/35 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    />
  );
}
