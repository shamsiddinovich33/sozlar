import Link from "next/link";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { UserMenu } from "@/components/layout/user-menu";

/** Sticky app header: logo on phones, "New set", language and the user menu. */
export function TopBar({
  name,
  username,
  image,
  adminUrl = null,
}: {
  adminUrl?: string | null;
  name: string | null;
  username: string | null;
  image: string | null;
}) {
  const t = useTranslations("nav");
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-lingrow-bg/80 px-4 backdrop-blur-md sm:px-6">
      <Logo href="/dashboard" variant="dark" className="text-white md:invisible" />
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/sets/new"
          aria-label={t("createSet")}
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-lingrow-primary px-3 text-sm font-bold text-lingrow-on-primary shadow-[0_6px_18px_color-mix(in_srgb,var(--color-lingrow-primary)_25%,transparent)] transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.98] active:bg-lingrow-primary-active motion-reduce:hover:translate-y-0 sm:px-3.5"
        >
          <Plus className="size-4" aria-hidden />
          <span className="hidden sm:inline">{t("newSet")}</span>
        </Link>
        <LanguageSwitcher />
        <UserMenu name={name} username={username} image={image} adminUrl={adminUrl} />
      </div>
    </header>
  );
}
