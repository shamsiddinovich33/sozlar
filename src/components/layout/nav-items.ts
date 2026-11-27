import { Compass, House, Library, UserRound, UsersRound, type LucideIcon } from "lucide-react";

/** `label` is a key in the "nav" messages. */
export type NavItem = {
  href: string;
  label: "dashboard" | "library" | "explore" | "groups" | "profile";
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "dashboard", icon: House },
  { href: "/library", label: "library", icon: Library },
  { href: "/explore", label: "explore", icon: Compass },
  { href: "/groups", label: "groups", icon: UsersRound },
  { href: "/profile", label: "profile", icon: UserRound },
];

export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
