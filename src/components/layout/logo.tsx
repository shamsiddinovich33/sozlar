import Link from "next/link";
import { useTranslations } from "next-intl";

import { LingrowMark, type LogoVariant } from "@/components/brand/lingrow-mark";
import { cn } from "@/lib/utils";

/**
 * Lingrow mark plus the word "Lingrow". The mark carries the accessible name ("Lingrow");
 * the visible word is hidden from screen readers so the name is read once.
 */
export function Logo({
  className,
  href = "/",
  variant = "auto",
}: {
  className?: string;
  href?: string;
  /** "dark" for dark backgrounds (white stairs), "light" for light ones, "auto" follows the theme */
  variant?: LogoVariant;
}) {
  const t = useTranslations("nav");
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg text-xl font-bold tracking-tight focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none",
        className,
      )}
    >
      <LingrowMark variant={variant} title="Lingrow" className="size-8 shrink-0" />
      <span aria-hidden>Lingrow</span>
      <span className="sr-only">{t("homeSuffix")}</span>
    </Link>
  );
}
