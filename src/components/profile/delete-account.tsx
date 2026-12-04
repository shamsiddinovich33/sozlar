"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";

import { deleteAccount } from "@/app/(app)/profile/actions";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
import { useMessage } from "@/i18n/use-message";

export function DeleteAccount({
  username,
  hasPassword,
}: {
  username: string;
  hasPassword: boolean;
}) {
  const t = useTranslations("profile");
  const tc = useTranslations("common");
  const message = useMessage();
  const [open, setOpen] = useState(false);
  const [confirmUsername, setConfirmUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const ready = confirmUsername.trim().toLowerCase() === username && (!hasPassword || password);

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="border border-red-400/60 text-red-300 hover:border-red-400 hover:bg-red-400/10 hover:text-red-200"
      >
        <Trash2 aria-hidden />
        {t("deleteAccount")}
      </Button>
      <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
        <DialogContent role="alertdialog">
          <DialogHeader>
            <DialogTitle>{t("deleteAccount")}</DialogTitle>
            <DialogDescription>{t("deleteDialogText")}</DialogDescription>
          </DialogHeader>
          <ul className="grid list-disc gap-1 pl-5 text-sm text-lingrow-text">
            <li>{t("deleteItemSets")}</li>
            <li>{t("deleteItemProgress")}</li>
            <li>{t("deleteItemGroups")}</li>
          </ul>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              startTransition(async () => {
                const result = await deleteAccount({ confirmUsername, password });
                // On success the action signs out and redirects.
                if (result && !result.ok) setError(result.error);
              });
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="confirm-username">
                {t.rich("confirmUsername", {
                  username,
                  b: (chunks) => <span className="font-mono font-bold">{chunks}</span>,
                })}
              </Label>
              <Input
                id="confirm-username"
                value={confirmUsername}
                onChange={(e) => setConfirmUsername(e.target.value)}
                autoComplete="off"
                autoCapitalize="none"
              />
            </div>
            {hasPassword && (
              <div className="grid gap-2">
                <Label htmlFor="delete-password">{t("password")}</Label>
                <PasswordInput
                  variant="lingrow"
                  id="delete-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-400">
                {message(error)}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                {tc("cancel")}
              </Button>
              <Button type="submit" variant="destructive" disabled={!ready || isPending}>
                {isPending && <Loader2 className="animate-spin" aria-hidden />}
                {t("deleteForever")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
