import {
  Compass,
  House,
  Library,
  Settings,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

/** `label` is a key in the "nav" messages. */
export type NavItem = {
  href: string;
  label: "dashboard" | "library" | "explore" | "groups" | "profile" | "settings";
  icon: LucideIcon;
  /**
   * Sections that light this item up where they have no item of their own (the phone tab bar
   * has no Settings tab, so Profile stands for /settings there)
   */
  also?: string[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "dashboard", icon: House },
  { href: "/library", label: "library", icon: Library },
  { href: "/explore", label: "explore", icon: Compass },
  { href: "/groups", label: "groups", icon: UsersRound },
  { href: "/profile", label: "profile", icon: UserRound, also: ["/settings"] },
];

/** Shown at the bottom of the sidebar only (on phones Settings is in the avatar menu). */
export const SIDEBAR_FOOTER_ITEMS: NavItem[] = [
  { href: "/settings", label: "settings", icon: Settings },
];

function matches(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Whether a nav item is the current section; `withAliases` also counts its `also` paths. */
export function isNavActive(pathname: string, item: NavItem, withAliases = false): boolean {
  const paths = withAliases ? [item.href, ...(item.also ?? [])] : [item.href];
  return paths.some((h) => matches(pathname, h));
}
