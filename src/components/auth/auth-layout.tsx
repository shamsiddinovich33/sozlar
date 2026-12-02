"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Check } from "lucide-react";

import { authFocus } from "@/components/auth/styles";
import { VocabularyCloud } from "@/components/landing/vocabulary-cloud";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

const TRUST_POINTS = ["trustFlashcards", "trustImport", "trustProgress"] as const;

/**
 * Shared frame of the sign-in / sign-up pages: navy background with soft glows, the logo,
 * the form column and (on wide screens) a brand panel with the vocabulary cloud.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  const t = useTranslations("auth");
  const pathname = usePathname();
  const tagline = pathname.startsWith("/register") ? t("panelRegister") : t("panelLogin");

  return (
    <div className="dark relative isolate flex min-h-dvh flex-col overflow-hidden bg-lingrow-bg text-white">
      {/* Orange glow behind the card, navy glow in the opposite corner */}
      <div
        aria-hidden
        className="pointer-events-none absolute [top:50%] [left:50%] -z-10 size-[44rem] max-w-none -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-lingrow-primary)_12%,transparent),transparent_65%)] lg:[left:25%]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 -right-48 -z-10 size-[40rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-lingrow-navy)_55%,transparent),transparent_65%)]"
      />

      <header className="flex items-center justify-between gap-4 px-4 py-5 sm:px-8">
        <Logo variant="dark" className="text-white" />
        <Link
          href="/"
          className={cn(
            "hidden items-center gap-1.5 rounded-md text-sm text-lingrow-subtle transition-colors hover:text-white lg:inline-flex",
            authFocus,
          )}
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("backHome")}
        </Link>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-2">
        <main className="flex items-start justify-center px-4 pt-2 pb-16 sm:px-5 sm:pt-6 lg:items-center lg:pt-0">
          {children}
        </main>

        <aside className="hidden flex-col items-center justify-center gap-6 px-8 pb-16 motion-safe:animate-[lingrow-auth-in_0.5s_ease-out_0.2s_backwards] lg:flex">
          <VocabularyCloud
            className="h-[22rem] w-full max-w-[30rem]"
            maxRadius={150}
            maxWords={7}
            srList={false}
          />
          <p className="max-w-sm text-center text-lg font-semibold text-balance text-white">
            {tagline}
          </p>
          <ul className="grid gap-2.5">
            {TRUST_POINTS.map((key) => (
              <li key={key} className="flex items-center gap-2.5 text-sm text-lingrow-text">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-lingrow-orange-soft text-lingrow-primary-hover">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
