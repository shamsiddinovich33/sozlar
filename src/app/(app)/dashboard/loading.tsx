import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";

/** Same shapes as the dashboard, so nothing jumps when the data arrives. */
export default function DashboardLoading() {
  const t = useTranslations("common");
  return (
    <div
      className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-10"
      role="status"
      aria-label={t("loading")}
    >
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-7 w-32 rounded-full" />
      </div>
      <div className="grid gap-6 rounded-2xl border border-lingrow-border bg-lingrow-card p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
        <div className="grid gap-4">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-1.5 w-full rounded-full" />
          <Skeleton className="h-11 w-44" />
        </div>
        <div className="grid justify-items-center gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="size-32 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="grid gap-4">
        <Skeleton className="h-6 w-44" />
        <div className="flex gap-4 overflow-hidden sm:grid sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-40 w-[78%] shrink-0 rounded-2xl sm:w-auto" />
          ))}
        </div>
      </div>
      <div className="grid gap-4">
        <Skeleton className="h-6 w-32" />
        <div className="grid divide-y divide-white/[0.06] rounded-2xl border border-lingrow-border bg-lingrow-card">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3.5">
              <Skeleton className="size-10" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
