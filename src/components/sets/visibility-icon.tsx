import { KeyRound, Lock } from "lucide-react";
import type { Visibility } from "@prisma/client";
import { useTranslations } from "next-intl";

/** Lock icon for non-public sets; nothing for public ones. */
export function VisibilityIcon({ visibility }: { visibility: Visibility }) {
  const t = useTranslations("visibility");
  if (visibility === "PUBLIC") return null;
  const Icon = visibility === "PASSWORD" ? KeyRound : Lock;
  return (
    <span title={t(visibility)} className="inline-flex text-muted-foreground">
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">{t(visibility)}</span>
    </span>
  );
}
