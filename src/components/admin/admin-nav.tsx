"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Flag, LayoutDashboard, ScrollText, Users, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const ITEMS: { path: string; key: "overview" | "reports" | "users" | "audit"; icon: LucideIcon }[] =
  [
    { path: "/", key: "overview", icon: LayoutDashboard },
    { path: "/reports", key: "reports", icon: Flag },
    { path: "/users", key: "users", icon: Users },
    { path: "/audit", key: "audit", icon: ScrollText },
  ];

/**
 * Sections of the admin panel: a vertical list in the desktop sidebar, scrollable tabs on
 * phones. `base` is "" on the admin subdomain and "/admin" on the main site.
 */
export function AdminNav({
  base,
  openReports,
  variant,
}: {
  base: string;
  openReports: number;
  variant: "sidebar" | "tabs";
}) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const sidebar = variant === "sidebar";

  return (
    <nav
      aria-label={t("nav")}
      className={
        sidebar
          ? "grid gap-1"
          : "flex [scrollbar-width:none] gap-1 overflow-x-auto border-b border-white/[0.06] px-4"
      }
    >
      {ITEMS.map(({ path, key, icon: Icon }) => {
        const href = path === "/" ? base || "/" : `${base}${path}`;
        const active =
          path === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        const badge = key === "reports" && openReports > 0 && (
          <span className="ml-auto rounded-full bg-red-400/15 px-1.5 text-xs font-bold text-red-300 tabular-nums">
            {openReports}
          </span>
        );
        return (
          <Link
            key={key}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none",
              sidebar
                ? "flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-semibold transition-colors"
                : "-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors",
              sidebar &&
                (active
                  ? "bg-lingrow-primary/[0.14] text-white"
                  : "text-lingrow-text hover:bg-white/[0.05] hover:text-white"),
              !sidebar &&
                (active
                  ? "border-lingrow-primary text-white"
                  : "border-transparent text-lingrow-text hover:text-white"),
            )}
          >
            {sidebar && (
              <Icon
                className={cn("size-4.5 shrink-0", active && "text-lingrow-primary")}
                aria-hidden
              />
            )}
            {t(key)}
            {badge}
          </Link>
        );
      })}
    </nav>
  );
}
