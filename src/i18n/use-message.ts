"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";

import { translateMessage, type LooseTranslator } from "@/i18n/message";

/** Turns message references (validation and action errors) into text in the viewer's language. */
export function useMessage() {
  const t = useTranslations() as unknown as LooseTranslator;
  return useCallback((text: string) => translateMessage(t, text), [t]);
}
