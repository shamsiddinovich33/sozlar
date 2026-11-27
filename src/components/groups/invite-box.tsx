"use client";

import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { MAX_GROUP_MEMBERS } from "@/lib/groups";
import { useTranslations } from "next-intl";

export function InviteBox({
  inviteToken,
  memberCount,
}: {
  inviteToken: string;
  memberCount: number;
}) {
  const t = useTranslations("groups");
  const full = memberCount >= MAX_GROUP_MEMBERS;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/groups/join/${inviteToken}`);
      toast.success(t("linkCopied"));
    } catch {
      toast.error(t("linkCopyFailed"));
    }
  }

  return (
    <div className="grid gap-3 rounded-xl bg-card p-5 shadow-sm">
      <div className="grid gap-1">
        <h2 className="font-bold">{t("inviteTitle", { max: MAX_GROUP_MEMBERS })}</h2>
        <p className="text-sm text-muted-foreground">{t("inviteText")}</p>
      </div>
      <div>
        <Button onClick={() => void copy()} disabled={full}>
          <Link2 aria-hidden />
          {full ? t("full") : t("copyLink")}
        </Button>
      </div>
    </div>
  );
}
