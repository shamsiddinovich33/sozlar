import {
  Compass,
  House,
  Library,
  Settings,
  ShieldCheck,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

/** `label` is a key in the "nav" messages. */
export type NavItem = {
  href: string;
  label: "dashboard" | "library" | "explore" | "groups" | "profile" | "settings" | "admin";
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "dashboard", icon: House },
  { href: "/library", label: "library", icon: Library },
  { href: "/explore", label: "explore", icon: Compass },
  { href: "/groups", label: "groups", icon: UsersRound },
  { href: "/profile", label: "profile", icon: UserRound },
];

/** At the bottom of the sidebar; the last tab of the phone tab bar. */
export const SIDEBAR_FOOTER_ITEMS: NavItem[] = [
  { href: "/settings", label: "settings", icon: Settings },
];

/** Only shown to admins (sidebar footer and the avatar menu). */
export const ADMIN_ITEM: NavItem = { href: "/admin", label: "admin", icon: ShieldCheck };

function matches(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Whether a nav item is the current section. */
export function isNavActive(pathname: string, item: NavItem): boolean {
  return matches(pathname, item.href);
}
