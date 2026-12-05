import { Card } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/admin";
import { formatRelative, type DateLocale } from "@/lib/dates";
import { getAuditLog } from "@/lib/queries/admin";
import { getLocale, getTranslations } from "next-intl/server";

export default async function AdminAuditPage() {
  await requireAdminPage();
  const [t, locale, rows] = await Promise.all([
    getTranslations("admin"),
    getLocale(),
    getAuditLog(),
  ]);
  const now = new Date();
  if (rows.length === 0) {
    return <Card className="p-8 text-center text-lingrow-text">{t("noAudit")}</Card>;
  }
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-white/[0.06]">
        {rows.map((r) => (
          <li key={r.id} className="grid gap-0.5 px-4 py-3 text-sm sm:px-5">
            <p className="text-white">
              <span className="font-mono text-lingrow-primary-hover">{r.action}</span>
              {r.details && <span className="text-lingrow-text"> · {r.details}</span>}
            </p>
            <p className="text-xs text-lingrow-subtle">
              @{r.admin.username ?? r.admin.email} ·{" "}
              {formatRelative(r.createdAt, locale as DateLocale, now)} · {r.targetType}:{r.targetId}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
