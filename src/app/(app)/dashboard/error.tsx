"use client";

import { reportError } from "@/lib/report-error";
import { useEffect } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";

/** The home page could not load: a small inline alert with "Retry". */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("dashboard");
  const tf = useTranslations("feedback");
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-[960px]">
      <div
        role="alert"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-300"
      >
        <AlertCircle className="size-5 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">{t("loadError")}</span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-red-300/40 px-3 font-semibold text-red-200 transition-colors hover:bg-red-400/15 focus-visible:ring-[3px] focus-visible:ring-red-300/50 focus-visible:outline-none"
        >
          <RotateCw className="size-3.5" aria-hidden />
          {tf("retry")}
        </button>
      </div>
    </div>
  );
}
