/** Date shown as "last updated" on the privacy policy and the terms. Change it with the text. */
export const LEGAL_UPDATED = new Date("2026-12-05T00:00:00Z");

/** Where people can write about privacy or the terms (CONTACT_EMAIL), if configured. */
export function contactEmail(): string | null {
  const value = process.env.CONTACT_EMAIL?.trim();
  return value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}

export const PRIVACY_SECTIONS = [
  "collect",
  "use",
  "cookies",
  "services",
  "visible",
  "retention",
  "rights",
  "security",
  "children",
  "changes",
] as const;

export const TERMS_SECTIONS = [
  "accept",
  "account",
  "content",
  "rules",
  "moderation",
  "service",
  "liability",
  "ending",
  "changes",
] as const;
