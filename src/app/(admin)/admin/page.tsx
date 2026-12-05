import { Card } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/admin";
import { getAdminOverview } from "@/lib/queries/admin";
import { getTranslations } from "next-intl/server";

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const [t, o] = await Promise.all([getTranslations("admin"), getAdminOverview()]);
  const tiles = [
    { label: t("stats.users"), value: o.users },
    { label: t("stats.newUsers"), value: o.newUsers },
    { label: t("stats.suspended"), value: o.suspended },
    { label: t("stats.sets"), value: o.sets },
    { label: t("stats.publicSets"), value: o.publicSets },
    { label: t("stats.openReports"), value: o.openReports, alert: o.openReports > 0 },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {tiles.map((tile) => (
        <Card key={tile.label} className="grid gap-1 p-4">
          <dt className="text-sm text-lingrow-text">{tile.label}</dt>
          <dd
            className={
              tile.alert
                ? "text-2xl font-bold text-red-300 tabular-nums"
                : "text-2xl font-bold text-white tabular-nums"
            }
          >
            {tile.value.toLocaleString("en-US")}
          </dd>
        </Card>
      ))}
    </dl>
  );
}
