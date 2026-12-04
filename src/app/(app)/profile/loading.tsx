import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";

export default function ProfileLoading() {
  const t = useTranslations("common");
  return (
    <div
      className="mx-auto grid w-full max-w-[1040px] gap-8"
      role="status"
      aria-label={t("loading")}
    >
      <div className="flex items-center gap-5">
        <Skeleton className="size-24 rounded-full" />
        <div className="grid gap-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-28" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[84px] rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}
