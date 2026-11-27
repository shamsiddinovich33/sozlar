"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  Copy,
  Ellipsis,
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  const router = useRouter();
  const [confirm, setConfirm] = useState<"delete" | "reset" | null>(null);
  const [saved, setSavedState] = useState(initiallySaved);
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
      toast.success(
        next ? 'Kutubxonadagi "Saqlanganlar"ga qo\'shildi' : "Saqlanganlardan olib tashlandi",
      );
    });
  }

  function copy() {
    startCopying(async () => {
      const result = await copySet(setId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Nusxa kutubxonangizga qo'shildi. Uni xohlagancha tahrirlashingiz mumkin");
      router.push(`/sets/${result.data.id}`);
    });
  }

  async function share() {
    const url = `${window.location.origin}/sets/${setId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(
        visibility === "PRIVATE"
          ? "Havola nusxalandi. Eslatma: to'plam hozir faqat sizga ko'rinadi"
          : "Havola nusxalandi",
      );
    } catch {
      toast.error("Havolani nusxalab bo'lmadi");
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
          {saved ? "Saqlangan" : "Saqlash"}
        </Button>
      )}
      {canCopy && !isOwner && (
        <Button variant="outline" onClick={copy} disabled={copying}>
          {copying ? <Loader2 className="animate-spin" aria-hidden /> : <Copy aria-hidden />}
          O&apos;zimga nusxalash
        </Button>
      )}
      <Button variant="outline" onClick={() => void share()}>
        <Share2 aria-hidden />
        Ulashish
      </Button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Boshqa amallar">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {isOwner && (
            <DropdownMenuItem asChild>
              <Link href={`/sets/${setId}/edit`}>
                <Pencil aria-hidden />
                Tahrirlash
              </Link>
            </DropdownMenuItem>
          )}
          {isOwner && (
            <DropdownMenuItem onSelect={copy} disabled={copying}>
              <Copy aria-hidden />
              Nusxa yaratish
            </DropdownMenuItem>
          )}
          {!isOwner && !canCopy && (
            <DropdownMenuItem disabled>
              <Copy aria-hidden />
              Nusxa olish yopiq (muallif ruxsat bermagan)
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setConfirm("reset")}>
            <RotateCcw aria-hidden />
            Progressni tiklash
          </DropdownMenuItem>
          {isOwner && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirm("delete")}>
                <Trash2 aria-hidden />
                O&apos;chirish
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirm === "reset"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Progressni tiklash"
        description="Bu to'plamdagi barcha so'zlar bo'yicha natijalaringiz o'chiriladi. Davom etasizmi?"
        confirmLabel="Tiklash"
        onConfirm={async () => {
          const result = await resetProgress(setId);
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success("Progress tiklandi");
          router.refresh();
          return true;
        }}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="To'plamni o'chirish"
        description={`"${title}" va undagi barcha kartalar butunlay o'chiriladi. Bu amalni ortga qaytarib bo'lmaydi.`}
        confirmLabel="O'chirish"
        onConfirm={async () => {
          const result = await deleteSet(setId);
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success("To'plam o'chirildi");
          router.replace("/library");
          return true;
        }}
      />
    </div>
  );
}
