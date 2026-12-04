"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { getAvatarUploadParams, removeAvatar, setAvatar } from "@/app/(app)/profile/actions";
import { UserAvatar } from "@/components/layout/user-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cloudinaryErrorMessage } from "@/lib/cloudinary-errors";
import { useTranslations } from "next-intl";
import { useMessage } from "@/i18n/use-message";

const MAX_BYTES = 2 * 1024 * 1024;
const UPLOAD_FAILED = "profile.avatarFailed";

/** An error whose message is a message reference (see src/i18n/message.ts). */
class UploadError extends Error {}
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Avatar upload/remove: validates the file, uploads it to Cloudinary with signed params and
 * saves the URL (unchanged logic, shared by the profile header and the settings page).
 */
function useAvatarUpload() {
  const t = useTranslations("profile");
  const message = useMessage();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    if (!TYPES.includes(file.type)) {
      toast.error(t("avatarType"));
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error(t("avatarSize"));
      return;
    }
    setBusy(true);
    try {
      const params = await getAvatarUploadParams();
      if (!params.ok) throw new UploadError(params.error);
      const body = new FormData();
      body.append("file", file);
      for (const [key, value] of Object.entries(params.data.fields)) body.append(key, value);
      const response = await fetch(params.data.uploadUrl, { method: "POST", body });
      const json: unknown = await response.json().catch(() => null);
      const url =
        typeof json === "object" && json !== null && "secure_url" in json
          ? String(json.secure_url)
          : null;
      if (!response.ok || !url) {
        const raw =
          typeof json === "object" &&
          json !== null &&
          "error" in json &&
          typeof json.error === "object" &&
          json.error !== null &&
          "message" in json.error
            ? String(json.error.message)
            : `HTTP ${response.status}`;
        console.error("Cloudinary upload failed:", raw);
        throw new UploadError(cloudinaryErrorMessage(raw));
      }
      const saved = await setAvatar({ url });
      if (!saved.ok) throw new UploadError(saved.error);
      toast.success(t("avatarUpdated"));
      router.refresh();
    } catch (error) {
      // Network and parsing errors come in English from the browser; show our own message.
      toast.error(message(error instanceof UploadError ? error.message : UPLOAD_FAILED));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    const result = await removeAvatar();
    setBusy(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(t("avatarRemoved"));
    router.refresh();
  }

  const fileInput: ReactNode = (
    <input
      ref={inputRef}
      type="file"
      accept={TYPES.join(",")}
      className="hidden"
      aria-hidden
      tabIndex={-1}
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) void upload(file);
        e.target.value = "";
      }}
    />
  );
  return { busy, pick: () => inputRef.current?.click(), remove, fileInput, t };
}

/** Profile header avatar: hovering shows a camera; clicking opens the upload. */
export function AvatarButton({
  name,
  image,
  uploadEnabled,
}: {
  name: string | null;
  image: string | null;
  uploadEnabled: boolean;
}) {
  const { busy, pick, fileInput, t } = useAvatarUpload();
  const avatar = (
    <UserAvatar
      name={name}
      image={image}
      className="size-20 sm:size-24"
      fallbackClassName="text-2xl sm:text-3xl"
    />
  );
  if (!uploadEnabled) return avatar;
  return (
    <>
      <button
        type="button"
        onClick={pick}
        disabled={busy}
        aria-label={t("changeAvatar")}
        title={t("changeAvatar")}
        className="group/avatar relative shrink-0 cursor-pointer rounded-full focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/60 focus-visible:outline-none disabled:cursor-wait"
      >
        {avatar}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 grid place-items-center rounded-full bg-black/55 text-white transition-opacity duration-150",
            busy
              ? "opacity-100"
              : "opacity-0 group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100",
          )}
        >
          {busy ? <Loader2 className="size-6 animate-spin" /> : <Camera className="size-6" />}
        </span>
      </button>
      {fileInput}
    </>
  );
}

/** Settings avatar: picture with "Change" and "Remove" buttons. */
export function AvatarUploader({
  name,
  image,
  uploadEnabled,
}: {
  name: string | null;
  image: string | null;
  uploadEnabled: boolean;
}) {
  const { busy, pick, remove, fileInput, t } = useAvatarUpload();
  return (
    <div className="flex items-center gap-4">
      <UserAvatar name={name} image={image} className="size-20" fallbackClassName="text-2xl" />
      {uploadEnabled ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={pick} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Camera aria-hidden />}
            {t("changeAvatar")}
          </Button>
          {image && (
            <Button variant="ghost" size="sm" onClick={() => void remove()} disabled={busy}>
              <Trash2 aria-hidden />
              {t("removeAvatar")}
            </Button>
          )}
          {fileInput}
        </div>
      ) : (
        <p className="text-sm text-lingrow-subtle">{t("avatarDisabled")}</p>
      )}
    </div>
  );
}
