"use server";

import { cookies } from "next/headers";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { LOCALE_COOKIE, isLocale } from "@/i18n/config";

const ONE_YEAR_S = 60 * 60 * 24 * 365;

/** Switches the interface language on this browser and, when signed in, in the profile. */
export async function setLocaleAction(locale: unknown): Promise<void> {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: ONE_YEAR_S,
    sameSite: "lax",
  });
  const userId = (await auth())?.user?.id;
  if (userId) await db.user.update({ where: { id: userId }, data: { locale } });
}
