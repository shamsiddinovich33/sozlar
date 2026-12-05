"use client";

import { reportError } from "@/lib/report-error";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function ErrorContent({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("feedback");
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto grid max-w-md justify-items-center gap-5 py-16 text-center"
    >
      <span className="grid size-16 place-items-center rounded-full bg-error/15 text-error-text">
        <AlertTriangle className="size-8" aria-hidden />
      </span>
      <h1 className="text-2xl font-bold">{t("error")}</h1>
      <p className="text-muted-foreground">
        {t("errorText")}
        {error.digest && (
          <span className="mt-2 block font-mono text-xs">{t("code", { code: error.digest })}</span>
        )}
      </p>
      <Button onClick={reset}>{t("retry")}</Button>
    </div>
  );
}
