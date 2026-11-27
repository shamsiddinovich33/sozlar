"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ellipsis, LogOut, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { GroupRole } from "@prisma/client";

import { deleteGroup, leaveGroup, regenerateInvite, renameGroup } from "@/app/(app)/groups/actions";
import { ConfirmDialog } from "@/components/sets/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { GROUP_NAME_MAX } from "@/lib/groups";
import type { ActionResult } from "@/types/actions";
import { useTranslations } from "next-intl";

type Dialogs = "rename" | "regenerate" | "delete" | "leave" | null;

export function GroupMenu({
  groupId,
  name,
  role,
}: {
  groupId: string;
  name: string;
  role: GroupRole;
}) {
  const t = useTranslations("groups");
  const tc = useTranslations("common");
  const router = useRouter();
  const [dialog, setDialog] = useState<Dialogs>(null);
  const [newName, setNewName] = useState(name);
  const [isPending, startTransition] = useTransition();
  const isOwner = role === "OWNER";

  async function run(action: () => Promise<ActionResult<null>>, success: string, goTo?: string) {
    const result = await action();
    if (!result.ok) {
      toast.error(result.error);
      return false;
    }
    toast.success(success);
    if (goTo) router.replace(goTo);
    else router.refresh();
    return true;
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label={t("actions")}>
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          {isOwner ? (
            <>
              <DropdownMenuItem
                onSelect={() => {
                  setNewName(name);
                  setDialog("rename");
                }}
              >
                <Pencil aria-hidden />
                {t("rename")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setDialog("regenerate")}>
                <RefreshCw aria-hidden />
                {t("regenerate")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setDialog("delete")}>
                <Trash2 aria-hidden />
                {t("delete")}
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem variant="destructive" onSelect={() => setDialog("leave")}>
              <LogOut aria-hidden />
              {t("leave")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={dialog === "rename"}
        onOpenChange={(open) => !open && !isPending && setDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("renameTitle")}</DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                if (await run(() => renameGroup(groupId, newName), t("renamed"))) setDialog(null);
              });
            }}
          >
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              aria-label={t("name")}
              maxLength={GROUP_NAME_MAX}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                {tc("cancel")}
              </Button>
              <Button type="submit" disabled={!newName.trim() || isPending}>
                {tc("save")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={dialog === "regenerate"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("regenerate")}
        description={t("regenerateText")}
        confirmLabel={t("regenerateConfirm")}
        onConfirm={() => run(() => regenerateInvite(groupId), t("regenerated"))}
      />
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("delete")}
        description={t("deleteText", { name })}
        confirmLabel={tc("delete")}
        onConfirm={() => run(() => deleteGroup(groupId), t("deleted"), "/groups")}
      />
      <ConfirmDialog
        open={dialog === "leave"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("leave")}
        description={t("leaveText")}
        confirmLabel={t("leaveConfirm")}
        onConfirm={() => run(() => leaveGroup(groupId), t("left"), "/groups")}
      />
    </>
  );
}
