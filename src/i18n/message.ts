/**
 * Validation and action errors travel as message keys (optionally with values) and are turned
 * into text where they are shown, in the viewer's language.
 */
const SEPARATOR = "␞";

export type MessageValues = Record<string, string | number>;

/** A translatable message reference: "validation.passwordMin" plus optional values. */
export function msg(key: string, values?: MessageValues): string {
  return values ? `${key}${SEPARATOR}${JSON.stringify(values)}` : key;
}

export function parseMsg(text: string): { key: string; values?: MessageValues } {
  const at = text.indexOf(SEPARATOR);
  if (at === -1) return { key: text };
  try {
    return { key: text.slice(0, at), values: JSON.parse(text.slice(at + 1)) as MessageValues };
  } catch {
    return { key: text.slice(0, at) };
  }
}

/** The minimal translator shape both next-intl's server and client translators satisfy. */
export type LooseTranslator = {
  (key: string, values?: MessageValues): string;
  has: (key: string) => boolean;
};

/** Text for a message reference; anything that is not a known key is shown as is. */
export function translateMessage(t: LooseTranslator, text: string): string {
  const { key, values } = parseMsg(text);
  return t.has(key) ? t(key, values) : key;
}
