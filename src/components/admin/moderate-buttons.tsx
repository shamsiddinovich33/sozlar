"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { moderateSet } from "@/app/(admin)/admin/actions";
import { ConfirmDialog } from "@/components/sets/confirm-dialog";
import { Button } from "@/components/ui/button";
import type { ModerationAction } from "@/lib/validators/admin";

/** Dismiss / hide / make private / delete for one reported set, each confirmed first. */
export function ModerateButtons({ setId, title }: { setId: string; title: string }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [pending, setPending] = useState<ModerationAction | null>(null);

  const actions: { action: ModerationAction; destructive?: boolean }[] = [
    { action: "dismiss" },
    { action: "hide" },
    { action: "private" },
    { action: "delete", destructive: true },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map(({ action, destructive }) => (
        <Button
          key={action}
          size="sm"
          variant={destructive ? "destructive" : "outline"}
          onClick={() => setPending(action)}
        >
          {t(`moderate.${action}`)}
        </Button>
      ))}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending ? t(`moderate.${pending}`) : ""}
        description={pending ? t(`moderate.${pending}Confirm`, { title }) : ""}
        confirmLabel={pending ? t(`moderate.${pending}`) : ""}
        onConfirm={async () => {
          if (!pending) return false;
          const result = await moderateSet({ setId, action: pending });
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success(t("done"));
          router.refresh();
          return true;
        }}
      />
    </div>
  );
}
