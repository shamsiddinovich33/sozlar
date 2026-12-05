"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  Copy,
  Ellipsis,
  Flag,
  Loader2,
  Pencil,
  RotateCcw,
  Share2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Visibility } from "@prisma/client";

import { copySet, setSaved } from "@/app/(app)/sets/library-actions";
import { deleteSet, resetProgress } from "@/app/(app)/sets/study-actions";
import { ConfirmDialog } from "@/components/sets/confirm-dialog";
import { ReportDialog } from "@/components/sets/report-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "next-intl";

type SetActionsProps = {
  setId: string;
  title: string;
  isOwner: boolean;
  visibility: Visibility;
  canSave: boolean;
  saved: boolean;
  canCopy: boolean;
};

export function SetActions({
  setId,
  title,
  isOwner,
  visibility,
  canSave,
  saved: initiallySaved,
  canCopy,
}: SetActionsProps) {
  const t = useTranslations("set");
  const router = useRouter();
  const [confirm, setConfirm] = useState<"delete" | "reset" | null>(null);
  const [saved, setSavedState] = useState(initiallySaved);
  const [reportOpen, setReportOpen] = useState(false);
  const [saving, startSaving] = useTransition();
  const [copying, startCopying] = useTransition();

  function toggleSaved() {
    const next = !saved;
    setSavedState(next);
    startSaving(async () => {
      const result = await setSaved({ setId, saved: next });
      if (!result.ok) {
        setSavedState(!next);
        toast.error(result.error);
        return;
      }
      toast.success(next ? t("savedToast") : t("unsavedToast"));
    });
  }

  function copy() {
    startCopying(async () => {
      const result = await copySet(setId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(t("copyToast"));
      router.push(`/sets/${result.data.id}`);
    });
  }

  async function share() {
    const url = `${window.location.origin}/sets/${setId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(visibility === "PRIVATE" ? t("linkCopiedPrivate") : t("linkCopied"));
    } catch {
      toast.error(t("linkCopyFailed"));
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canSave && (
        <Button
          variant={saved ? "secondary" : "outline"}
          onClick={toggleSaved}
          disabled={saving}
          aria-pressed={saved}
        >
          {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
          {saved ? t("saved") : t("save")}
        </Button>
      )}
      {canCopy && !isOwner && (
        <Button variant="outline" onClick={copy} disabled={copying}>
          {copying ? <Loader2 className="animate-spin" aria-hidden /> : <Copy aria-hidden />}
          {t("copy")}
        </Button>
      )}
      <Button variant="outline" onClick={() => void share()}>
        <Share2 aria-hidden />
        {t("share")}
      </Button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label={t("moreActions")}>
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {isOwner && (
            <DropdownMenuItem asChild>
              <Link href={`/sets/${setId}/edit`}>
                <Pencil aria-hidden />
                {t("edit")}
              </Link>
            </DropdownMenuItem>
          )}
          {isOwner && (
            <DropdownMenuItem onSelect={copy} disabled={copying}>
              <Copy aria-hidden />
              {t("duplicate")}
            </DropdownMenuItem>
          )}
          {!isOwner && !canCopy && (
            <DropdownMenuItem disabled>
              <Copy aria-hidden />
              {t("copyClosed")}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setConfirm("reset")}>
            <RotateCcw aria-hidden />
            {t("resetProgress")}
          </DropdownMenuItem>
          {!isOwner && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setReportOpen(true)}>
                <Flag aria-hidden />
                {t("report")}
              </DropdownMenuItem>
            </>
          )}
          {isOwner && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirm("delete")}>
                <Trash2 aria-hidden />
                {t("deleteTitle")}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {!isOwner && <ReportDialog setId={setId} open={reportOpen} onOpenChange={setReportOpen} />}
      <ConfirmDialog
        open={confirm === "reset"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t("resetProgress")}
        description={t("resetText")}
        confirmLabel={t("resetConfirm")}
        onConfirm={async () => {
          const result = await resetProgress(setId);
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success(t("resetDone"));
          router.refresh();
          return true;
        }}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t("deleteTitle")}
        description={t("deleteText", { title })}
        confirmLabel={t("deleteTitle")}
        onConfirm={async () => {
          const result = await deleteSet(setId);
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success(t("deleted"));
          router.replace("/library");
          return true;
        }}
      />
    </div>
  );
}
