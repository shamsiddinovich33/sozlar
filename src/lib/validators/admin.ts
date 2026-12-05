import { z } from "zod";

import { setIdSchema } from "@/lib/validators/set";

export const MODERATION_ACTIONS = ["dismiss", "hide", "private", "delete"] as const;
export type ModerationAction = (typeof MODERATION_ACTIONS)[number];

export const moderateSetSchema = z.object({
  setId: setIdSchema,
  action: z.enum(MODERATION_ACTIONS),
});

export const suspendUserSchema = z.object({
  userId: setIdSchema,
  suspended: z.boolean(),
});

export const adminUserSearchSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
});
