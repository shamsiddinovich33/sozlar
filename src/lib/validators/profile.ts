import { z } from "zod";

import { DAILY_GOAL_MAX, DAILY_GOAL_MIN } from "@/lib/daily-goal";
import { msg } from "@/i18n/message";
import { registerSchema, usernameSchema } from "@/lib/validators/auth";

export const profileSchema = z.object({
  name: registerSchema.shape.name,
  username: usernameSchema,
  email: registerSchema.shape.email,
});

export const changePasswordSchema = z
  .object({
    /** Empty for accounts that never had a password (Google sign-in). */
    currentPassword: z.string().max(72),
    newPassword: registerSchema.shape.password,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "validation.newPasswordSame",
    path: ["newPassword"],
  });

export const deleteAccountSchema = z.object({
  confirmUsername: z.string().trim().toLowerCase().min(1, "validation.usernameRequired"),
  password: z.string().max(72),
});

const dailyGoalRange = msg("validation.dailyGoalRange", {
  min: DAILY_GOAL_MIN,
  max: DAILY_GOAL_MAX,
});

export const dailyGoalSchema = z.object({
  dailyGoal: z
    .number(dailyGoalRange)
    .int(dailyGoalRange)
    .min(DAILY_GOAL_MIN, dailyGoalRange)
    .max(DAILY_GOAL_MAX, dailyGoalRange),
});

export const avatarSchema = z.object({ url: z.string().max(500) });

export type ProfileInput = z.infer<typeof profileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;

export const deviceSessionIdSchema = z.object({
  id: z.string().trim().min(1).max(64),
});
export type DailyGoalInput = z.infer<typeof dailyGoalSchema>;
