import "server-only";

import { isAdminAccount, parseAdminEmails } from "@/lib/admin-rules";
import { db } from "@/lib/db";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function getAdminOverview(now = new Date()) {
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
  const [users, newUsers, suspended, sets, publicSets, reportedSets, openReports] =
    await Promise.all([
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: weekAgo } } }),
      db.user.count({ where: { suspendedAt: { not: null } } }),
      db.set.count(),
      db.set.count({ where: { visibility: "PUBLIC" } }),
      db.set.count({ where: { reports: { some: { resolvedAt: null } } } }),
      db.setReport.count({ where: { resolvedAt: null } }),
    ]);
  return { users, newUsers, suspended, sets, publicSets, reportedSets, openReports };
}

/** Sets with unresolved reports, most reported first. */
export async function getOpenReports() {
  return db.set.findMany({
    where: { reports: { some: { resolvedAt: null } } },
    orderBy: [{ reportCount: "desc" }, { updatedAt: "desc" }],
    take: 100,
    select: {
      id: true,
      title: true,
      visibility: true,
      discoverable: true,
      reportCount: true,
      owner: { select: { id: true, username: true, email: true } },
      _count: { select: { cards: true } },
      reports: {
        where: { resolvedAt: null },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          reason: true,
          details: true,
          createdAt: true,
          reporter: { select: { username: true } },
        },
      },
    },
  });
}

/** Users matching a search (email, username or name), newest first. */
export async function searchUsers(q: string | undefined) {
  const admins = parseAdminEmails(process.env.ADMIN_EMAILS);
  const contains = (value: string) => ({ contains: value, mode: "insensitive" as const });
  const rows = await db.user.findMany({
    where: q
      ? { OR: [{ email: contains(q) }, { username: contains(q) }, { name: contains(q) }] }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      emailVerified: true,
      suspendedAt: true,
      createdAt: true,
      _count: { select: { sets: true } },
    },
  });
  return rows.map((u) => ({ ...u, isAdmin: isAdminAccount(u, admins) }));
}

export async function getAuditLog(take = 100) {
  return db.adminAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      action: true,
      targetType: true,
      targetId: true,
      details: true,
      createdAt: true,
      admin: { select: { username: true, email: true } },
    },
  });
}
