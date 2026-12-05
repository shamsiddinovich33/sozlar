"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { LingrowMark } from "@/components/brand/lingrow-mark";
import {
  ADMIN_ITEM,
  NAV_ITEMS,
  SIDEBAR_FOOTER_ITEMS,
  isNavActive,
  type NavItem,
} from "@/components/layout/nav-items";
import { SIDEBAR_COOKIE } from "@/components/layout/sidebar-cookie";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** "auto": icons only on tablets (768–1023px), full from 1024px; otherwise the saved choice. */
export type SidebarMode = "auto" | "collapsed" | "expanded";

const focusRing =
  "focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none";

/**
 * App sidebar (hidden on phones, where the bottom tab bar takes over). The active item has an
 * orange bar that slides between items; the width change is animated and the choice is kept
 * in a cookie, so the server renders the right width without a flash.
 */
export function Sidebar({
  mode: initialMode,
  adminUrl = null,
}: {
  mode: SidebarMode;
  /** Link to the admin panel when the user is an admin */
  adminUrl?: string | null;
}) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<SidebarMode>(initialMode);
  const [tablet, setTablet] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setTablet(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const compact = mode === "collapsed" || (mode === "auto" && tablet);

  function toggle() {
    const next: SidebarMode = compact ? "expanded" : "collapsed";
    setMode(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next === "collapsed" ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  }

  function renderItem(item: NavItem) {
    const { href, label, icon: Icon } = item;
    const active = isNavActive(pathname, item);
    const link = (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-semibold transition-colors duration-150",
          "group-data-[mode=collapsed]/sb:justify-center group-data-[mode=collapsed]/sb:px-0 group-data-[mode=auto]/sb:max-lg:justify-center group-data-[mode=auto]/sb:max-lg:px-0",
          active
            ? "bg-lingrow-primary/[0.12] text-white"
            : "text-lingrow-text hover:bg-white/[0.04] hover:text-white",
          focusRing,
        )}
      >
        {active && (
          <motion.span
            layoutId="sidebar-active"
            aria-hidden
            className="absolute inset-y-2 -left-3 w-[3px] rounded-r-full bg-lingrow-primary"
            transition={
              reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }
            }
          />
        )}
        <Icon className={cn("size-5 shrink-0", active && "text-lingrow-primary")} aria-hidden />
        <span className="truncate group-data-[mode=collapsed]/sb:sr-only group-data-[mode=auto]/sb:max-lg:sr-only">
          {t(label)}
        </span>
      </Link>
    );
    return (
      <li key={href}>
        {compact ? (
          <Tooltip>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{t(label)}</TooltipContent>
          </Tooltip>
        ) : (
          link
        )}
      </li>
    );
  }

  return (
    <aside
      data-mode={mode}
      className={cn(
        "group/sb sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-white/[0.06] bg-lingrow-bg-alt transition-[width] duration-200 ease-out motion-reduce:transition-none md:flex",
        "data-[mode=collapsed]:w-[72px] data-[mode=auto]:max-lg:w-[72px]",
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center px-5",
          "group-data-[mode=collapsed]/sb:justify-center group-data-[mode=collapsed]/sb:px-0 group-data-[mode=auto]/sb:max-lg:justify-center group-data-[mode=auto]/sb:max-lg:px-0",
        )}
      >
        <Link
          href="/dashboard"
          aria-label={t("homeLink")}
          className={cn("flex items-center gap-2.5 rounded-lg", focusRing)}
        >
          <LingrowMark variant="dark" className="size-8 shrink-0" />
          <span
            aria-hidden
            className="text-xl font-bold tracking-tight text-white group-data-[mode=collapsed]/sb:hidden group-data-[mode=auto]/sb:max-lg:hidden"
          >
            Lingrow
          </span>
        </Link>
      </div>

      <nav aria-label={t("main")} className="flex flex-1 flex-col px-3 py-3">
        <ul className="grid gap-1">{NAV_ITEMS.map(renderItem)}</ul>
        <ul className="mt-auto grid gap-1 pt-3">
          {(adminUrl
            ? [{ ...ADMIN_ITEM, href: adminUrl }, ...SIDEBAR_FOOTER_ITEMS]
            : SIDEBAR_FOOTER_ITEMS
          ).map(renderItem)}
        </ul>
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={compact ? t("expand") : t("collapse")}
          aria-expanded={!compact}
          className={cn(
            "flex h-10 w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-sm text-lingrow-subtle transition-colors hover:bg-white/[0.04] hover:text-white",
            compact && "justify-center px-0",
            focusRing,
          )}
        >
          {compact ? (
            <PanelLeftOpen className="size-5" aria-hidden />
          ) : (
            <>
              <PanelLeftClose className="size-5" aria-hidden />
              {t("collapseShort")}
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
