import "server-only";

import { getTranslations } from "next-intl/server";

import { translateMessage, type LooseTranslator } from "@/i18n/message";

/** Text for a message reference (see `msg`) in the request's language. */
export async function translate(text: string): Promise<string> {
  const t = (await getTranslations()) as unknown as LooseTranslator;
  return translateMessage(t, text);
}
