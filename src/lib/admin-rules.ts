/**
 * Who is an admin: an email listed in ADMIN_EMAILS (comma-separated) whose account has a
 * confirmed email and is not suspended. Requiring the confirmation stops someone from signing
 * up with an admin address before its owner does. Pure functions, unit-tested.
 */
export function parseAdminEmails(value: string | undefined): Set<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)),
  );
}

export function isAdminAccount(
  user: { email: string; emailVerified: Date | null; suspendedAt: Date | null } | null,
  adminEmails: ReadonlySet<string>,
): boolean {
  return (
    !!user &&
    user.emailVerified !== null &&
    user.suspendedAt === null &&
    adminEmails.has(user.email.trim().toLowerCase())
  );
}
