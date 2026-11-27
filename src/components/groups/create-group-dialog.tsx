"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";

import { createGroup } from "@/app/(app)/groups/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { GROUP_NAME_MAX } from "@/lib/groups";
import { useTranslations } from "next-intl";
import { useMessage } from "@/i18n/use-message";

export function CreateGroupDialog({ size = "default" }: { size?: "default" | "lg" }) {
  const t = useTranslations("groups");
  const message = useMessage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <Button size={size} onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        {t("create")}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (isPending) return;
          setOpen(next);
          if (!next) {
            setName("");
            setError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("createTitle")}</DialogTitle>
            <DialogDescription>{t("createText")}</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              startTransition(async () => {
                const result = await createGroup(name);
                if (!result.ok) {
                  setError(result.error);
                  return;
                }
                setOpen(false);
                router.push(`/groups/${result.data.id}?tab=members`);
              });
            }}
          >
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
              aria-label={t("name")}
              aria-invalid={!!error}
              maxLength={GROUP_NAME_MAX}
              autoFocus
            />
            {error && (
              <p role="alert" className="text-sm text-error-text">
                {message(error)}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={!name.trim() || isPending}>
                {isPending && <Loader2 className="animate-spin" aria-hidden />}
                {t("create")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
