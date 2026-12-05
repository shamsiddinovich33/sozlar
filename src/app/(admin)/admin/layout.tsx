import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { AdminNav } from "@/components/admin/admin-nav";
import { AdminSignOut } from "@/components/admin/admin-sign-out";
import { mainSiteUrl, requireAdminPage } from "@/lib/admin";
import { adminBasePath } from "@/lib/admin-host";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin");
  return {
    title: { absolute: `${t("meta")} | Lingrow` },
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

function Brand({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-lingrow-orange-soft text-lingrow-primary-hover">
        <ShieldCheck className="size-5" aria-hidden />
      </span>
      <span className="grid leading-tight">
        <span className="font-extrabold text-white">Lingrow</span>
        <span className="text-xs font-semibold tracking-wide text-lingrow-primary-hover uppercase">
          {label}
        </span>
      </span>
    </span>
  );
}

/**
 * The admin panel's own frame, separate from the learning app: its own sidebar (tabs on
 * phones), no app navigation. Every page below also checks admin access itself.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const adminId = await requireAdminPage();
  const [t, tn, admin, openReports] = await Promise.all([
    getTranslations("admin"),
    getTranslations("nav"),
    db.user.findUnique({ where: { id: adminId }, select: { email: true } }),
    db.setReport.count({ where: { resolvedAt: null } }),
  ]);
  const base = adminBasePath();
  const appUrl = mainSiteUrl("/dashboard");
  // On the subdomain, signing out ends on its own login page; on the main site, on the landing.
  const afterSignOut = base ? "/" : "/login";

  return (
    <div className="flex min-h-dvh bg-lingrow-bg text-white">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-lingrow-primary px-4 py-2 font-semibold text-lingrow-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {tn("skipToContent")}
      </a>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r border-white/[0.06] bg-lingrow-bg-alt px-3 py-5 md:flex">
        <div className="px-2">
          <Brand label={t("brand")} />
        </div>
        <AdminNav base={base} openReports={openReports} variant="sidebar" />
        <div className="mt-auto grid gap-1 border-t border-white/[0.06] pt-4">
          <p className="truncate px-3 pb-2 text-xs text-lingrow-subtle" title={admin?.email}>
            {t("signedInAs", { email: admin?.email ?? "" })}
          </p>
          <a
            href={appUrl}
            className="flex h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-lingrow-text transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {t("backToApp")}
          </a>
          <AdminSignOut to={afterSignOut} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-lingrow-bg/90 backdrop-blur-md md:hidden">
          <div className="flex h-14 items-center justify-between gap-3 px-4">
            <Brand label={t("brand")} />
            <div className="flex items-center gap-1">
              <a
                href={appUrl}
                aria-label={t("backToApp")}
                className="grid size-10 place-items-center rounded-[10px] text-lingrow-text hover:bg-white/[0.05] hover:text-white focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
              >
                <ArrowLeft className="size-4" aria-hidden />
              </a>
              <AdminSignOut to={afterSignOut} compact />
            </div>
          </div>
          <AdminNav base={base} openReports={openReports} variant="tabs" />
        </header>

        <main
          id="main"
          className="mx-auto grid w-full max-w-[1040px] content-start gap-6 px-4 py-6 sm:px-6 md:py-8"
        >
          <div>
            <h1 className="text-2xl font-extrabold text-white">{t("title")}</h1>
            <p className="text-sm text-lingrow-text">{t("subtitle")}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
