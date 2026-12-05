import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await getTranslations("admin"))("meta"),
    robots: { index: false, follow: false },
  };
}

/** Admin panel frame. Every page below also checks admin access itself. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPage();
  const [t, openReports] = await Promise.all([
    getTranslations("admin"),
    db.setReport.count({ where: { resolvedAt: null } }),
  ]);
  return (
    <div className="mx-auto grid w-full max-w-[1040px] gap-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-lingrow-orange-soft text-lingrow-primary-hover">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-white">{t("title")}</h1>
          <p className="text-sm text-lingrow-text">{t("subtitle")}</p>
        </div>
      </div>
      <AdminNav openReports={openReports} />
      {children}
    </div>
  );
}
