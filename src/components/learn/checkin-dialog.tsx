"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

type CheckinDialogProps = {
  open: boolean;
  percent: number;
  answered: number;
  untilNext: number;
  onRestart: () => void;
  onContinue: () => void;
};

export function CheckinDialog({
  open,
  percent,
  answered,
  untilNext,
  onRestart,
  onContinue,
}: CheckinDialogProps) {
  const t = useTranslations("learn");
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onContinue()}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t("checkinTitle")}</DialogTitle>
          <DialogDescription>{t("checkinText")}</DialogDescription>
        </DialogHeader>
        <dl className="grid gap-3">
          <div className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3">
            <dt className="text-muted-foreground">{t("overall")}</dt>
            <dd className="text-lg font-bold text-success-text">{percent}%</dd>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3">
            <dt className="text-muted-foreground">{t("answered")}</dt>
            <dd className="text-lg font-bold">{answered}</dd>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3">
            <dt className="text-muted-foreground">{t("untilNext")}</dt>
            <dd className="text-lg font-bold">{untilNext}</dd>
          </div>
        </dl>
        <DialogFooter>
          <Button variant="outline" onClick={onRestart}>
            {t("restart")}
          </Button>
          <Button variant="cta" onClick={onContinue} autoFocus>
            {t("continue")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
