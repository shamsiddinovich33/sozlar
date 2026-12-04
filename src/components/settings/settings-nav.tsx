"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Globe,
  KeyRound,
  Monitor,
  Target,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export const SETTINGS_SECTIONS: {
  id: string;
  key: "profile" | "password" | "devices" | "dailyGoal" | "language" | "danger";
  icon: LucideIcon;
  danger?: boolean;
}[] = [
  { id: "profile", key: "profile", icon: UserRound },
  { id: "password", key: "password", icon: KeyRound },
  { id: "devices", key: "devices", icon: Monitor },
  { id: "daily-goal", key: "dailyGoal", icon: Target },
  { id: "language", key: "language", icon: Globe },
  { id: "danger", key: "danger", icon: AlertTriangle, danger: true },
];

/**
 * Section links: a sticky column on wide screens, a scrolling tab row on phones. The link of
 * the section in view is highlighted.
 */
export function SettingsNav() {
  const t = useTranslations("settings");
  const [active, setActive] = useState(SETTINGS_SECTIONS[0]!.id);
  // After a click, keep the clicked section highlighted while the page scrolls there.
  const lockUntil = useRef(0);

  // The section whose top has passed the header; at the very bottom, the last section.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (Date.now() < lockUntil.current) return;
        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let current = SETTINGS_SECTIONS[0]!.id;
        for (const s of SETTINGS_SECTIONS) {
          const el = document.getElementById(s.id);
          if (el && el.getBoundingClientRect().top <= 140) current = s.id;
        }
        if (atBottom) current = SETTINGS_SECTIONS[SETTINGS_SECTIONS.length - 1]!.id;
        setActive(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <nav
      aria-label={t("nav")}
      className="sticky top-16 z-20 -mx-4 border-b border-white/[0.06] bg-lingrow-bg/90 px-4 py-2 backdrop-blur-md lg:top-24 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
    >
      <ul className="flex [scrollbar-width:none] gap-1 overflow-x-auto lg:grid lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {SETTINGS_SECTIONS.map(({ id, key, icon: Icon, danger }) => {
          const current = active === id;
          return (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                aria-current={current ? "true" : undefined}
                onClick={() => {
                  lockUntil.current = Date.now() + 1000;
                  setActive(id);
                }}
                className={cn(
                  "flex h-10 items-center gap-2.5 rounded-[10px] px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none",
                  current
                    ? danger
                      ? "bg-red-400/10 text-red-300"
                      : "bg-lingrow-primary/[0.12] text-white"
                    : danger
                      ? "text-red-300/80 hover:bg-red-400/10 hover:text-red-300"
                      : "text-lingrow-text hover:bg-white/[0.04] hover:text-white",
                )}
              >
                <Icon
                  className={cn("size-4 shrink-0", current && !danger && "text-lingrow-primary")}
                  aria-hidden
                />
                {t(key)}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
