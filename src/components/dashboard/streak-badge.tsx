import { useTranslations } from "next-intl";
import { Flame } from "lucide-react";

/** "🔥 5 day streak" pill; nothing when there is no streak. */
export function StreakBadge({ days }: { days: number }) {
  const t = useTranslations("dashboard");
  if (days <= 0) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-lingrow-orange-soft px-3 py-1 text-sm font-semibold text-lingrow-primary-hover">
      <Flame
        className="size-4 motion-safe:animate-[lingrow-burn_1.5s_ease-in-out_infinite]"
        aria-hidden
      />
      {t("streak", { count: days })}
    </span>
  );
}
