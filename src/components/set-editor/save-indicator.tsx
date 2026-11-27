import { AlertCircle, Check, Loader2 } from "lucide-react";

import type { AutosaveStatus } from "@/hooks/use-autosave";
import { useTranslations } from "next-intl";

export function SaveIndicator({
  status,
  onRetry,
}: {
  status: AutosaveStatus;
  onRetry: () => void;
}) {
  const t = useTranslations("editor");
  return (
    <div role="status" aria-live="polite" className="flex h-8 items-center text-sm">
      {status === "saving" && (
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {t("saving")}
        </span>
      )}
      {status === "saved" && (
        <span className="flex items-center gap-1.5 text-success-text">
          <Check className="size-4" aria-hidden />
          {t("saved")}
        </span>
      )}
      {status === "error" && (
        <span className="flex items-center gap-1.5 text-error-text">
          <AlertCircle className="size-4" aria-hidden />
          {t("saveFailed")}
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer font-semibold underline underline-offset-2"
          >
            {t("retry")}
          </button>
        </span>
      )}
    </div>
  );
}
