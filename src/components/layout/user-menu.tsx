"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LogOut, Settings, ShieldCheck, UserRound } from "lucide-react";

import { signOutAction } from "@/app/(app)/actions";
import { UserAvatar, getInitials } from "@/components/layout/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserMenuProps = {
  /** Link to the admin panel when the user is an admin */
  adminUrl?: string | null;
  name: string | null;
  username: string | null;
  image: string | null;
};

export function UserMenu({ name, username, image, adminUrl = null }: UserMenuProps) {
  const t = useTranslations("nav");

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t("userMenu", { initials: getInitials(name ?? username) })}
        className="cursor-pointer rounded-full ring-2 ring-transparent transition-shadow hover:ring-white/15 focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/60 focus-visible:outline-none"
      >
        <UserAvatar name={name} image={image} className="size-9" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="grid gap-0.5">
          <span className="truncate">{name ?? username}</span>
          {username && (
            <span className="truncate text-xs font-normal text-muted-foreground">@{username}</span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <UserRound aria-hidden />
            {t("profile")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden />
            {t("settings")}
          </Link>
        </DropdownMenuItem>
        {adminUrl && (
          <DropdownMenuItem asChild>
            <Link href={adminUrl}>
              <ShieldCheck aria-hidden />
              {t("admin")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void signOutAction()}>
          <LogOut aria-hidden />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
