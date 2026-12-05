"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { resendVerificationEmail } from "@/app/(app)/profile/actions";
import { useMessage } from "@/i18n/use-message";
import { cn } from "@/lib/utils";

/** "Send again" for the email confirmation link. */
export function ResendVerificationButton({ className }: { className?: string }) {
  const t = useTranslations("verify");
  const message = useMessage();
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);
  return (
    <button
      type="button"
      disabled={pending || sent}
      onClick={() =>
        startTransition(async () => {
          const result = await resendVerificationEmail();
          if (result.ok) {
            setSent(true);
            toast.success(t("sent"));
          } else toast.error(message(result.error));
        })
      }
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md font-semibold text-lingrow-primary-hover underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none disabled:cursor-default disabled:text-lingrow-subtle disabled:no-underline",
        className,
      )}
    >
      {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
      {sent ? t("sentShort") : t("resend")}
    </button>
  );
}
