"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", key: "overview" },
  { href: "/admin/reports", key: "reports" },
  { href: "/admin/users", key: "users" },
  { href: "/admin/audit", key: "audit" },
] as const;

/** Tabs of the admin panel. */
export function AdminNav({ openReports }: { openReports: number }) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  return (
    <nav
      aria-label={t("nav")}
      className="flex [scrollbar-width:none] gap-1 overflow-x-auto border-b border-white/[0.06]"
    >
      {TABS.map(({ href, key }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none",
              active
                ? "border-lingrow-primary text-white"
                : "border-transparent text-lingrow-text hover:text-white",
            )}
          >
            {t(key)}
            {key === "reports" && openReports > 0 && (
              <span className="rounded-full bg-red-400/15 px-1.5 text-xs font-bold text-red-300 tabular-nums">
                {openReports}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
