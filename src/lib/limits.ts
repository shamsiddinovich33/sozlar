export const LIMITS = {
  titleMax: 100,
  descriptionMax: 500,
  fieldMax: 500,
  cardsPerSet: 2000,
  importTextMax: 200_000,
  importFileBytes: 1_000_000,
  setPasswordMin: 4,
  setPasswordMax: 72,
  minCardsToStudy: 2,
  /** Smaller public sets are not listed in "Kashf etish" */
  minCardsToDiscover: 4,
} as const;

export const DEFAULT_SET_TITLE = "Nomsiz to'plam";
