"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { MailWarning, X } from "lucide-react";

import { ResendVerificationButton } from "@/components/verify/resend-button";

const DISMISS_KEY = "lingrow:verify-banner-dismissed";

/**
 * Reminder at the top of the app until the email is confirmed. It can be hidden for the
 * current browser session.
 */
export function VerifyBanner({ email }: { email: string }) {
  const t = useTranslations("verify");
  const tc = useTranslations("common");
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    try {
      setHidden(window.sessionStorage.getItem(DISMISS_KEY) === email);
    } catch {
      // Storage unavailable: keep showing the banner.
    }
  }, [email]);

  if (hidden) return null;
  return (
    <div
      role="status"
      className="mx-auto mb-6 flex w-full max-w-[1040px] items-start gap-3 rounded-2xl border border-lingrow-primary/30 bg-lingrow-primary/[0.08] px-4 py-3 text-sm text-lingrow-text"
    >
      <MailWarning className="mt-0.5 size-5 shrink-0 text-lingrow-primary-hover" aria-hidden />
      <p className="min-w-0 flex-1">
        {t.rich("banner", {
          email,
          b: (chunks) => <span className="font-semibold break-all text-white">{chunks}</span>,
        })}{" "}
        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          <ResendVerificationButton />
          <Link
            href="/settings#profile"
            className="rounded-md font-semibold text-lingrow-text underline-offset-4 hover:text-white hover:underline focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
          >
            {t("changeEmail")}
          </Link>
        </span>
      </p>
      <button
        type="button"
        onClick={() => {
          setHidden(true);
          try {
            window.sessionStorage.setItem(DISMISS_KEY, email);
          } catch {
            // Storage unavailable: hidden until the next page load.
          }
        }}
        aria-label={tc("close")}
        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-lingrow-subtle hover:bg-white/[0.06] hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
