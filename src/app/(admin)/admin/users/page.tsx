import { SuspendButton } from "@/components/admin/suspend-button";
import { Card } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/admin";
import { adminPath } from "@/lib/admin-host";
import { formatRelative, type DateLocale } from "@/lib/dates";
import { searchUsers } from "@/lib/queries/admin";
import { adminUserSearchSchema } from "@/lib/validators/admin";
import { getLocale, getTranslations } from "next-intl/server";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const adminId = await requireAdminPage();
  const { q } = adminUserSearchSchema.parse(await searchParams);
  const [t, locale, users] = await Promise.all([
    getTranslations("admin"),
    getLocale(),
    searchUsers(q),
  ]);
  const now = new Date();

  return (
    <div className="grid gap-4">
      <form role="search" className="flex gap-2" action={adminPath("/users")}>
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          maxLength={100}
          aria-label={t("searchUsers")}
          placeholder={t("searchUsers")}
          className="h-11 min-w-0 flex-1 rounded-[10px] border border-white/10 bg-lingrow-bg-alt px-3.5 text-sm text-white outline-none placeholder:text-lingrow-muted focus:border-lingrow-primary focus:ring-[3px] focus:ring-lingrow-primary/20"
        />
        <button
          type="submit"
          className="h-11 cursor-pointer rounded-[10px] bg-lingrow-primary px-4 text-sm font-bold text-lingrow-on-primary hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none"
        >
          {t("search")}
        </button>
      </form>
      {users.length === 0 ? (
        <Card className="p-8 text-center text-lingrow-text">{t("noUsers")}</Card>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-white/[0.06]">
            {users.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-white">
                    <span className="truncate">{u.name ?? u.username ?? u.email}</span>
                    {u.isAdmin && (
                      <span className="rounded-full bg-lingrow-orange-soft px-2 py-0.5 text-xs text-lingrow-primary-hover">
                        {t("adminBadge")}
                      </span>
                    )}
                    {u.suspendedAt && (
                      <span className="rounded-full bg-red-400/15 px-2 py-0.5 text-xs text-red-300">
                        {t("suspendedBadge")}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-lingrow-text">
                    @{u.username ?? "—"} · {u.email}
                    {u.emailVerified ? " ✓" : ` · ${t("unverified")}`}
                  </p>
                  <p className="text-xs text-lingrow-subtle">
                    {t("joined", { time: formatRelative(u.createdAt, locale as DateLocale, now) })}{" "}
                    · {t("setsCount", { count: u._count.sets })}
                  </p>
                </div>
                {!u.isAdmin && u.id !== adminId && (
                  <SuspendButton userId={u.id} label={u.email} suspended={u.suspendedAt !== null} />
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
