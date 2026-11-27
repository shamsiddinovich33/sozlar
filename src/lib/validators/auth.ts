import { z } from "zod";
import { msg } from "@/i18n/message";

export const USERNAME_REGEX = /^[a-z0-9_]+$/;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "validation.emailRequired")
  .pipe(z.email("validation.emailInvalid"));

const password = z
  .string()
  .min(8, msg("validation.passwordMin", { min: 8 }))
  .max(72, msg("validation.passwordMax", { max: 72 }));

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, msg("validation.usernameMin", { min: 3 }))
  .max(20, msg("validation.usernameMax", { max: 20 }))
  .regex(USERNAME_REGEX, "validation.usernameChars");

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, msg("validation.nameMin", { min: 2 }))
    .max(50, msg("validation.nameMax", { max: 50 })),
  username: usernameSchema,
  email,
  password,
});

export const loginSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1, "validation.identifierRequired"),
  password: z.string().min(1, "validation.passwordRequired"),
});

export const forgotPasswordSchema = z.object({ email });

/** Reset tokens are 32 random bytes in base64url (43 characters). */
export const resetTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export const resetPasswordSchema = z.object({ token: resetTokenSchema, password });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
