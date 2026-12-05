import { REPORT_DETAILS_MAX, REPORT_REASONS } from "@/lib/reports";
import { z } from "zod";

import { DEFAULT_SET_TITLE, LIMITS } from "@/lib/limits";
import { msg } from "@/i18n/message";
import {
  DEFAULT_DEFINITION_LANGUAGE,
  DEFAULT_TERM_LANGUAGE,
  SET_LANGUAGES,
} from "@/lib/set-languages";

const cardIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/, "validation.badId");
export const setIdSchema = cardIdSchema;

const cardText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} bo'sh bo'lmasligi kerak`)
    .max(LIMITS.fieldMax, `${label} ${LIMITS.fieldMax} belgidan oshmasligi kerak`);

export const cardInputSchema = z.object({
  id: cardIdSchema,
  term: cardText("Atama"),
  definition: cardText("Tarjima"),
  position: z
    .number()
    .int()
    .min(0)
    .max(LIMITS.cardsPerSet * 2),
});

const setDetailsSchema = z.object({
  title: z
    .string()
    .trim()
    .max(LIMITS.titleMax, msg("validation.titleMax", { max: LIMITS.titleMax }))
    .transform((t) => t || DEFAULT_SET_TITLE),
  description: z
    .string()
    .trim()
    .max(LIMITS.descriptionMax, msg("validation.descriptionMax", { max: LIMITS.descriptionMax }))
    .transform((d) => d || null),
  termLang: z.enum(SET_LANGUAGES).default(DEFAULT_TERM_LANGUAGE),
  definitionLang: z.enum(SET_LANGUAGES).default(DEFAULT_DEFINITION_LANGUAGE),
});

/** Incremental save: set details plus card changes since the last successful save. */
export const saveSetSchema = setDetailsSchema
  .extend({
    create: z.array(cardInputSchema).max(LIMITS.cardsPerSet),
    update: z.array(cardInputSchema).max(LIMITS.cardsPerSet),
    deleteIds: z.array(cardIdSchema).max(LIMITS.cardsPerSet),
  })
  .superRefine((value, ctx) => {
    const ids = [...value.create, ...value.update].map((c) => c.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", message: "validation.duplicateCardId" });
    }
  });

export type SaveSetInput = z.input<typeof saveSetSchema>;
export type CardInput = z.infer<typeof cardInputSchema>;

const importOptionsSchema = z.object({
  termSeparator: z.enum(["tab", "comma", "custom"]),
  cardSeparator: z.enum(["newline", "semicolon", "custom"]),
  customTermSeparator: z.string().max(10).optional(),
  customCardSeparator: z.string().max(10).optional(),
  skipHeader: z.boolean().optional(),
});

export const importCardsSchema = z.object({
  text: z.string().max(LIMITS.importTextMax, "validation.textTooLarge"),
  options: importOptionsSchema,
});

/** Others who can open a password-protected or group-shared set may copy it. */
const allowCopy = z.boolean().optional();
/** List a public set in "Kashf etish" (ignored for other visibilities). */
const discoverable = z.boolean().optional();

export const visibilitySchema = z.discriminatedUnion("visibility", [
  z.object({ visibility: z.literal("PUBLIC"), allowCopy, discoverable }),
  z.object({ visibility: z.literal("PRIVATE"), allowCopy }),
  z.object({
    visibility: z.literal("PASSWORD"),
    allowCopy,
    /** Empty keeps the current password (if any). */
    password: z
      .string()
      .max(LIMITS.setPasswordMax, msg("validation.setPasswordMax", { max: LIMITS.setPasswordMax }))
      .refine((p) => p === "" || p.length >= LIMITS.setPasswordMin, {
        message: msg("validation.setPasswordMin", { min: LIMITS.setPasswordMin }),
      }),
  }),
]);

export type VisibilityInput = z.infer<typeof visibilitySchema>;

export const unlockSetSchema = z.object({
  password: z.string().min(1, "validation.passwordRequired").max(LIMITS.setPasswordMax),
});

export const favoriteSchema = z.object({ cardId: cardIdSchema, starred: z.boolean() });

export const reportSetSchema = z.object({
  setId: setIdSchema,
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(REPORT_DETAILS_MAX).optional(),
});

export const studyModeSchema = z.enum(["FLASHCARDS", "LEARN"]);

export const finishSessionSchema = z.object({ sessionId: cardIdSchema });

export const submitAnswerSchema = z.object({
  setId: setIdSchema,
  cardId: cardIdSchema,
  correct: z.boolean(),
  /** Study session to count the answer in */
  sessionId: cardIdSchema.optional(),
});

export const savedSetSchema = z.object({ setId: setIdSchema, saved: z.boolean() });
