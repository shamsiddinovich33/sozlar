/** Reasons shown in the report dialog (same order as the ReportReason enum). */
export const REPORT_REASONS = [
  "SPAM",
  "INAPPROPRIATE",
  "COPYRIGHT",
  "WRONG_CONTENT",
  "OTHER",
] as const;
export type ReportReasonValue = (typeof REPORT_REASONS)[number];

/** A set reported by this many different users is no longer listed in "Kashf etish". */
export const REPORT_HIDE_THRESHOLD = 3;

export const REPORT_DETAILS_MAX = 500;
