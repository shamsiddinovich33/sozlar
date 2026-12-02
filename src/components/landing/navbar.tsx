"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";

import { landingFocus, PrimaryLink } from "@/components/landing/ui";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import { LANDING_ANCHORS } from "@/components/landing/anchors";

export function Navbar() {
  const t = useTranslations("landing");
  const menuId = useId();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-200",
        scrolled || open
          ? "border-lingrow-border bg-lingrow-bg/80 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Logo variant="dark" className="text-white" />

        <nav aria-label={t("navLabel")} className="hidden items-center gap-8 md:flex">
          {LANDING_ANCHORS.map((a) => (
            <a
              key={a.href}
              href={a.href}
              className={cn(
                "rounded-md text-sm font-medium text-lingrow-text transition-colors hover:text-white",
                landingFocus,
              )}
            >
              {t(a.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher closeOnScroll className="hidden md:inline-flex" />
          <Link
            href="/login"
            className={cn(
              "hidden rounded-md px-3 py-2 text-sm font-semibold text-white hover:text-lingrow-primary-hover sm:inline-flex",
              landingFocus,
            )}
          >
            {t("signIn")}
          </Link>
          <PrimaryLink href="/register" className="hidden h-10 px-4 sm:inline-flex">
            {t("getStarted")}
          </PrimaryLink>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-lg text-white hover:bg-white/10 md:hidden",
              landingFocus,
            )}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      <div
        id={menuId}
        hidden={!open}
        className="border-t border-lingrow-border bg-lingrow-bg/95 px-4 pb-6 backdrop-blur-md md:hidden"
      >
        <nav aria-label={t("navLabel")} className="grid gap-1 py-3">
          {LANDING_ANCHORS.map((a) => (
            <a
              key={a.href}
              href={a.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-lg px-3 py-3 text-base font-medium text-lingrow-text hover:bg-white/5 hover:text-white",
                landingFocus,
              )}
            >
              {t(a.key)}
            </a>
          ))}
        </nav>
        <div className="grid gap-3">
          <LanguageSwitcher variant="inline" />
          <Link
            href="/login"
            className={cn(
              "inline-flex h-12 items-center justify-center rounded-xl border border-white/15 text-sm font-semibold text-white",
              landingFocus,
            )}
          >
            {t("signIn")}
          </Link>
          <PrimaryLink href="/register">{t("getStarted")}</PrimaryLink>
        </div>
      </div>
    </header>
  );
}
