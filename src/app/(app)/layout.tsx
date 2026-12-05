import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { Sidebar, type SidebarMode } from "@/components/layout/sidebar";
import { SIDEBAR_COOKIE } from "@/components/layout/sidebar-cookie";
import { TopBar } from "@/components/layout/top-bar";
import { VerifyBanner } from "@/components/verify/verify-banner";
import { db } from "@/lib/db";
import { isEmailVerificationEnabled } from "@/lib/email-verification";
import { getAdminId } from "@/lib/admin";
import { adminEntryUrl } from "@/lib/admin-host";
import { requireUser } from "@/lib/session";

/** Shared frame of the signed-in app: sidebar (tab bar on phones), top bar and content. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { id, name, username, image } = await requireUser();
  const adminUrl = (await getAdminId()) ? adminEntryUrl() : null;
  const account = await db.user.findUnique({
    where: { id },
    select: { email: true, emailVerified: true, suspendedAt: true },
  });
  // A suspended (or deleted) account is signed out at once, not only at the next token check.
  if (!account || account.suspendedAt) redirect("/session-ended");
  const t = await getTranslations("nav");
  const saved = (await cookies()).get(SIDEBAR_COOKIE)?.value;
  const sidebarMode: SidebarMode =
    saved === "1" ? "collapsed" : saved === "0" ? "expanded" : "auto";

  return (
    <div className="flex min-h-dvh bg-lingrow-bg text-white">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-lingrow-primary px-4 py-2 font-semibold text-lingrow-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t("skipToContent")}
      </a>
      <Sidebar mode={sidebarMode} adminUrl={adminUrl} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar name={name} username={username} image={image} adminUrl={adminUrl} />
        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pt-8 md:pb-12"
        >
          {isEmailVerificationEnabled() && !account.emailVerified && (
            <VerifyBanner email={account.email} />
          )}
          {children}
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
