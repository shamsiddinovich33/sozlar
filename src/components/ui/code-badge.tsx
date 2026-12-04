import { cn } from "@/lib/utils";

/** Small square language-code badge ("EN", "UZ"…), orange when its row is selected. */
export function CodeBadge({ code, selected = false }: { code: string; selected?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid h-[22px] w-[26px] shrink-0 place-items-center rounded-md border bg-white/[0.06] text-[11px] font-semibold uppercase",
        selected
          ? "border-lingrow-primary/35 text-lingrow-primary-hover"
          : "border-white/[0.08] text-lingrow-text",
      )}
    >
      {code}
    </span>
  );
}
