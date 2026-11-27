import { msg } from "@/i18n/message";

/** Message reference (see `msg`) for an error message returned by the Cloudinary upload API. */
export function cloudinaryErrorMessage(raw: string | null | undefined): string {
  const message = (raw ?? "").split(" - String to sign")[0]!.trim();
  if (/cloud[_ ]name/i.test(message)) {
    return msg("errors.avatar.settings", { name: "CLOUDINARY_CLOUD_NAME" });
  }
  if (/api[_ ]key/i.test(message))
    return msg("errors.avatar.settings", { name: "CLOUDINARY_API_KEY" });
  if (/signature/i.test(message)) {
    return msg("errors.avatar.settings", { name: "CLOUDINARY_API_SECRET" });
  }
  if (/file size|too large/i.test(message)) return "errors.avatar.tooLarge";
  if (/format|invalid image/i.test(message)) return "errors.avatar.badFormat";
  return message
    ? msg("errors.avatar.failedWith", { reason: message.slice(0, 160) })
    : "errors.avatar.failed";
}
