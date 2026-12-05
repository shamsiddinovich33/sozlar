"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { setUserSuspended } from "@/app/(admin)/admin/actions";
import { ConfirmDialog } from "@/components/sets/confirm-dialog";
import { Button } from "@/components/ui/button";

/** Suspend or restore one account (confirmed first). */
export function SuspendButton({
  userId,
  label,
  suspended,
}: {
  userId: string;
  /** Email or username, shown in the confirmation */
  label: string;
  suspended: boolean;
}) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="sm"
        variant={suspended ? "outline" : "destructive"}
        onClick={() => setOpen(true)}
      >
        {suspended ? t("restore") : t("suspend")}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={suspended ? t("restore") : t("suspend")}
        description={
          suspended ? t("restoreConfirm", { user: label }) : t("suspendConfirm", { user: label })
        }
        confirmLabel={suspended ? t("restore") : t("suspend")}
        onConfirm={async () => {
          const result = await setUserSuspended({ userId, suspended: !suspended });
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success(t("done"));
          router.refresh();
          return true;
        }}
      />
    </>
  );
}
