"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2, LogOut } from "lucide-react";

import { adminSignOutAction } from "@/app/(admin)/admin/actions";
import { cn } from "@/lib/utils";

/**
 * Signs out and reloads on the current host (on the admin subdomain the session cookie belongs
 * to that host, and an Auth.js redirect would point to the main site).
 */
export function AdminSignOut({ to, compact = false }: { to: string; compact?: boolean }) {
  const t = useTranslations("admin");
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={compact ? t("signOut") : undefined}
      onClick={() =>
        startTransition(async () => {
          await adminSignOutAction();
          window.location.assign(to);
        })
      }
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-[10px] text-sm font-semibold text-lingrow-text transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70",
        compact ? "size-10 justify-center" : "h-10 w-full px-3",
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        <LogOut className="size-4" aria-hidden />
      )}
      {!compact && t("signOut")}
    </button>
  );
}
