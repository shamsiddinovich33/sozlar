import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { auth } from "@/lib/auth";
import { APP_TIME_ZONE } from "@/lib/dates";
import { LOCALE_COOKIE, resolveLocale, type Locale } from "@/i18n/config";

/** The viewer's language for this request (see resolveLocale for the order). */
export async function getRequestLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const cookie = cookieStore.get(LOCALE_COOKIE)?.value;
  // The profile setting matters only on a browser that has no cookie yet (e.g. a new device).
  const profile = cookie ? null : ((await auth())?.user?.locale ?? null);
  return resolveLocale({ cookie, profile, acceptLanguage: headerStore.get("accept-language") });
}

export default getRequestConfig(async () => {
  const locale = await getRequestLocale();
  return {
    locale,
    timeZone: APP_TIME_ZONE,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
