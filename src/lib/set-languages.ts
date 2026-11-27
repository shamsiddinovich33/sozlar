/** Languages a set's terms and definitions can be in (also used for text-to-speech). */
export const SET_LANGUAGES = [
  "en",
  "uz",
  "ru",
  "tr",
  "de",
  "fr",
  "es",
  "it",
  "ko",
  "ja",
  "zh",
  "ar",
] as const;
export type SetLanguage = (typeof SET_LANGUAGES)[number];

/** Native names, the same in every interface language. */
export const SET_LANGUAGE_NAMES: Record<SetLanguage, string> = {
  en: "English",
  uz: "O'zbekcha",
  ru: "Русский",
  tr: "Türkçe",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  it: "Italiano",
  ko: "한국어",
  ja: "日本語",
  zh: "中文",
  ar: "العربية",
};

/** BCP 47 tags for the browser's speech synthesis. */
export const SPEECH_TAGS: Record<SetLanguage, string> = {
  en: "en-US",
  uz: "uz-UZ",
  ru: "ru-RU",
  tr: "tr-TR",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  it: "it-IT",
  ko: "ko-KR",
  ja: "ja-JP",
  zh: "zh-CN",
  ar: "ar-SA",
};

export const DEFAULT_TERM_LANGUAGE: SetLanguage = "en";
export const DEFAULT_DEFINITION_LANGUAGE: SetLanguage = "uz";

export function isSetLanguage(value: unknown): value is SetLanguage {
  return typeof value === "string" && (SET_LANGUAGES as readonly string[]).includes(value);
}

/** A stored language code, falling back to the default for unknown values. */
export function toSetLanguage(
  value: string | null | undefined,
  fallback: SetLanguage,
): SetLanguage {
  return isSetLanguage(value) ? value : fallback;
}

/** The languages of one set's two sides. */
export type SetLanguages = { term: SetLanguage; definition: SetLanguage };
