import { Compass, House, Library, UserRound, UsersRound, type LucideIcon } from "lucide-react";

/** `label` is a key in the "nav" messages. */
export type NavItem = {
  href: string;
  label: "dashboard" | "library" | "explore" | "groups" | "profile";
  icon: LucideIcon;
  /** Other sections that belong to this item (e.g. settings under the profile) */
  also?: string[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "dashboard", icon: House },
  { href: "/library", label: "library", icon: Library },
  { href: "/explore", label: "explore", icon: Compass },
  { href: "/groups", label: "groups", icon: UsersRound },
  { href: "/profile", label: "profile", icon: UserRound, also: ["/settings"] },
];

function matches(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isNavActive(pathname: string, href: string): boolean {
  const item = NAV_ITEMS.find((i) => i.href === href);
  return [href, ...(item?.also ?? [])].some((h) => matches(pathname, h));
}
