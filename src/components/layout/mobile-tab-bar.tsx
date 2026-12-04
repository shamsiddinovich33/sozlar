"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { NAV_ITEMS, SIDEBAR_FOOTER_ITEMS, isNavActive } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

/** Bottom navigation on phones (below 768px), instead of the sidebar; Settings is the last tab. */
export function MobileTabBar() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-lingrow-bg-alt/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-6">
        {[...NAV_ITEMS, ...SIDEBAR_FOOTER_ITEMS].map((item) => {
          const { href, label, icon: Icon } = item;
          const active = isNavActive(pathname, item);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors focus-visible:bg-white/[0.04] focus-visible:outline-none",
                  active ? "text-lingrow-primary-hover" : "text-lingrow-subtle hover:text-white",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="max-w-full truncate px-0.5">{t(label)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
