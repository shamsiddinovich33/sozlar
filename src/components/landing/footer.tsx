import Link from "next/link";
import { useTranslations } from "next-intl";

import { LANDING_ANCHORS } from "@/components/landing/anchors";
import { SOCIAL_LINKS } from "@/components/landing/social-links";
import { landingFocus } from "@/components/landing/ui";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

const ICONS = {
  telegram: (
    <path d="M21.9 4.6 18.7 19.7c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13.4 1.7 11.9c-1-.3-1-1 .2-1.5L20.5 3.3c.9-.3 1.6.2 1.4 1.3Z" />
  ),
  github: (
    <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z" />
  ),
  youtube: (
    <path d="M23.5 6.5a3 3 0 0 0-2.1-2.1C19.5 3.9 12 3.9 12 3.9s-7.5 0-9.4.5A3 3 0 0 0 .5 6.5 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.5 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.5ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
  ),
} as const;

const SOCIAL_NAMES = { telegram: "Telegram", github: "GitHub", youtube: "YouTube" } as const;

export function Footer() {
  const t = useTranslations("landing");
  const tl = useTranslations("legal");
  return (
    <footer className="border-t border-lingrow-border">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr_1.2fr] md:items-center">
        <div className="grid gap-2">
          <Logo variant="dark" className="text-white" />
          <p className="max-w-xs text-sm text-lingrow-text">{t("footerTagline")}</p>
        </div>
        <nav
          aria-label={t("footerNav")}
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:justify-center"
        >
          {LANDING_ANCHORS.map((a) => (
            <a
              key={a.href}
              href={a.href}
              className={cn("rounded-md text-lingrow-text hover:text-white", landingFocus)}
            >
              {t(a.key)}
            </a>
          ))}
        </nav>
        <div className="grid gap-3 md:justify-items-end">
          <ul aria-label={t("social")} className="flex gap-2">
            {(Object.keys(SOCIAL_LINKS) as (keyof typeof SOCIAL_LINKS)[]).map((key) => (
              <li key={key}>
                <a
                  href={SOCIAL_LINKS[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={SOCIAL_NAMES[key]}
                  className={cn(
                    "grid size-9 place-items-center rounded-lg text-lingrow-text transition-colors hover:bg-lingrow-orange-soft hover:text-lingrow-primary",
                    landingFocus,
                  )}
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
                    {ICONS[key]}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-lingrow-subtle md:justify-end">
            <Link
              href="/privacy"
              className={cn("rounded-sm hover:text-white hover:underline", landingFocus)}
            >
              {tl("privacyLink")}
            </Link>
            <Link
              href="/terms"
              className={cn("rounded-sm hover:text-white hover:underline", landingFocus)}
            >
              {tl("termsLink")}
            </Link>
          </p>
          <p className="text-xs text-lingrow-subtle">
            {t("rights", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}
