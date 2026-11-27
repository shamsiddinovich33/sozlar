import type { GroupRole } from "@prisma/client";
import { msg } from "@/i18n/message";

export const MAX_GROUP_MEMBERS = 15;
export const GROUP_NAME_MAX = 60;

export const GROUP_ERRORS = {
  notFound: "errors.group.notFound",
  ownerOnly: "errors.group.ownerOnly",
  full: msg("errors.group.full", { max: MAX_GROUP_MEMBERS }),
  ownerCannotLeave: "errors.group.ownerCannotLeave",
  cannotRemoveSelf: "errors.group.cannotRemoveSelf",
  notYourSet: "errors.group.notYourSet",
  cannotRemoveSet: "errors.group.cannotRemoveSet",
} as const;

/** The owner can remove any set; a member only the sets they added. */
export function canRemoveGroupSet(role: GroupRole, addedById: string, userId: string): boolean {
  return role === "OWNER" || addedById === userId;
}

export function canJoin(memberCount: number): boolean {
  return memberCount < MAX_GROUP_MEMBERS;
}
