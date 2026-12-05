import { useTranslations } from "next-intl";
import { CheckCircle2, MailWarning } from "lucide-react";

import { ResendVerificationButton } from "@/components/verify/resend-button";

/** Under the email field in the settings: confirmed, or not yet with "Send again". */
export function EmailStatus({ verified }: { verified: boolean }) {
  const t = useTranslations("verify");
  if (verified) {
    return (
      <p className="flex items-center gap-1.5 text-sm text-emerald-400">
        <CheckCircle2 className="size-4" aria-hidden />
        {t("verified")}
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-lingrow-primary-hover">
      <span className="inline-flex items-center gap-1.5">
        <MailWarning className="size-4" aria-hidden />
        {t("notVerified")}
      </span>
      <ResendVerificationButton />
    </p>
  );
}
