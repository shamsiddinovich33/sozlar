import { z } from "zod";

import { GROUP_NAME_MAX } from "@/lib/groups";
import { setIdSchema } from "@/lib/validators/set";
import { msg } from "@/i18n/message";

export const groupIdSchema = setIdSchema;

export const groupNameSchema = z
  .string()
  .trim()
  .min(1, "validation.groupNameRequired")
  .max(GROUP_NAME_MAX, msg("validation.groupNameMax", { max: GROUP_NAME_MAX }));

/** Invite tokens are 32 random bytes in base64url (43 characters). */
export const inviteTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{32,64}$/);

export const addGroupSetsSchema = z.object({
  groupId: groupIdSchema,
  setIds: z.array(setIdSchema).min(1, "validation.pickOneSet").max(50),
});

export const groupMemberSchema = z.object({ groupId: groupIdSchema, userId: setIdSchema });
export const groupSetSchema = z.object({ groupId: groupIdSchema, setId: setIdSchema });
