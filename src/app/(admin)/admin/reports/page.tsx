import { ModerateButtons } from "@/components/admin/moderate-buttons";
import { Card } from "@/components/ui/card";
import { mainSiteUrl, requireAdminPage } from "@/lib/admin";
import { adminHost } from "@/lib/admin-host";
import { formatRelative, type DateLocale } from "@/lib/dates";
import { getOpenReports } from "@/lib/queries/admin";
import { getLocale, getTranslations } from "next-intl/server";

export default async function AdminReportsPage() {
  await requireAdminPage();
  const [t, tv, ts, locale, sets] = await Promise.all([
    getTranslations("admin"),
    getTranslations("visibility"),
    getTranslations("set"),
    getLocale(),
    getOpenReports(),
  ]);
  const now = new Date();

  if (sets.length === 0) {
    return <Card className="p-8 text-center text-lingrow-text">{t("noReports")}</Card>;
  }

  return (
    <ul className="grid gap-4">
      {sets.map((set) => (
        <li key={set.id}>
          <Card className="grid gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid min-w-0 gap-1">
                <a
                  href={mainSiteUrl(`/sets/${set.id}`)}
                  target={adminHost() ? "_blank" : undefined}
                  rel="noreferrer"
                  className="truncate text-lg font-bold text-white hover:underline"
                >
                  {set.title}
                </a>
                <p className="text-sm text-lingrow-text">
                  {t("owner")}: @{set.owner.username ?? "—"} ({set.owner.email}) ·{" "}
                  {tv(set.visibility)}
                  {set.visibility === "PUBLIC" && !set.discoverable && ` · ${t("hidden")}`} ·{" "}
                  {t("cards", { count: set._count.cards })}
                </p>
              </div>
              <span className="rounded-full bg-red-400/15 px-2.5 py-1 text-sm font-bold text-red-300">
                {t("reportCount", { count: set.reports.length })}
              </span>
            </div>
            <ul className="grid gap-2">
              {set.reports.map((r) => (
                <li key={r.id} className="rounded-lg bg-lingrow-bg-alt px-3 py-2 text-sm">
                  <span className="font-semibold text-white">
                    {ts(`reportReasons.${r.reason}`)}
                  </span>
                  <span className="text-lingrow-subtle">
                    {" "}
                    · @{r.reporter.username ?? "—"} ·{" "}
                    {formatRelative(r.createdAt, locale as DateLocale, now)}
                  </span>
                  {r.details && <p className="mt-1 text-lingrow-text">{r.details}</p>}
                </li>
              ))}
            </ul>
            <ModerateButtons setId={set.id} title={set.title} />
          </Card>
        </li>
      ))}
    </ul>
  );
}
