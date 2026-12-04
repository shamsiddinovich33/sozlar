import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";

export default function SettingsLoading() {
  const t = useTranslations("common");
  return (
    <div
      className="mx-auto grid w-full max-w-[1040px] gap-6"
      role="status"
      aria-label={t("loading")}
    >
      <Skeleton className="h-9 w-48" />
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="hidden gap-2 lg:grid lg:content-start">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
        <div className="grid gap-5">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
