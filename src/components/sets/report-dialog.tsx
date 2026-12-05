"use client";

import { useId, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { reportSet } from "@/app/(app)/sets/report-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useMessage } from "@/i18n/use-message";
import { REPORT_DETAILS_MAX, REPORT_REASONS, type ReportReasonValue } from "@/lib/reports";

/** Report someone else's set: a reason and optional details. */
export function ReportDialog({
  setId,
  open,
  onOpenChange,
}: {
  setId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("set");
  const tc = useTranslations("common");
  const message = useMessage();
  const id = useId();
  const [reason, setReason] = useState<ReportReasonValue | "">("");
  const [details, setDetails] = useState("");
  const [pending, startTransition] = useTransition();

  function submit() {
    if (!reason) return;
    startTransition(async () => {
      const result = await reportSet({ setId, reason, details: details.trim() || undefined });
      if (!result.ok) {
        toast.error(message(result.error));
        return;
      }
      toast.success(t("reportSent"));
      onOpenChange(false);
      setReason("");
      setDetails("");
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent>
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("reportTitle")}</DialogTitle>
            <DialogDescription>{t("reportText")}</DialogDescription>
          </DialogHeader>
          <fieldset className="grid gap-3">
            <legend id={`${id}-reason`} className="mb-3 text-sm font-semibold">
              {t("reportReason")}
            </legend>
            <RadioGroup
              aria-labelledby={`${id}-reason`}
              value={reason}
              onValueChange={(v) => setReason(v as ReportReasonValue)}
              className="grid gap-2.5"
            >
              {REPORT_REASONS.map((r) => (
                <div key={r} className="flex items-center gap-2.5">
                  <RadioGroupItem value={r} id={`${id}-${r}`} />
                  <Label htmlFor={`${id}-${r}`} className="cursor-pointer font-normal">
                    {t(`reportReasons.${r}`)}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </fieldset>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-details`}>{t("reportDetails")}</Label>
            <Textarea
              id={`${id}-details`}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={REPORT_DETAILS_MAX}
              placeholder={t("reportDetailsPlaceholder")}
              className="min-h-20"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={!reason || pending}>
              {pending && <Loader2 className="animate-spin" aria-hidden />}
              {t("reportSend")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
