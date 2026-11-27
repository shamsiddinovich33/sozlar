import type { Visibility } from "@prisma/client";

export type AccessDecision = "allow" | "needs_password" | "not_found";

/**
 * Who may view a set: the owner always; members of a study group the set was added to;
 * others depending on visibility (and password unlock).
 */
export function decideSetAccess(
  set: { ownerId: string; visibility: Visibility },
  viewerId: string,
  unlocked: boolean,
  sharedViaGroup = false,
): AccessDecision {
  if (set.ownerId === viewerId || sharedViaGroup) return "allow";
  switch (set.visibility) {
    case "PUBLIC":
      return "allow";
    case "PASSWORD":
      return unlocked ? "allow" : "needs_password";
    case "PRIVATE":
      return "not_found";
  }
}

/** Anyone who may open someone else's set can keep it in their "Saqlanganlar" list. */
export function canSaveSet(
  set: { ownerId: string },
  viewerId: string,
  decision: AccessDecision,
): boolean {
  return decision === "allow" && set.ownerId !== viewerId;
}

/**
 * Who may copy a set into their own library: the owner (a duplicate), anyone for public sets,
 * and people who can open a password-protected or group-shared set only if the owner allowed it.
 */
export function canCopySet(
  set: { ownerId: string; visibility: Visibility; allowCopy: boolean },
  viewerId: string,
  decision: AccessDecision,
): boolean {
  if (decision !== "allow") return false;
  if (set.ownerId === viewerId || set.visibility === "PUBLIC") return true;
  return set.allowCopy;
}
