import Link from "next/link";
import { useTranslations } from "next-intl";
import { BarChart3 } from "lucide-react";

import { Card } from "@/components/ui/card";

/** Instead of the charts while the user has not answered anything yet. */
export function NoActivity() {
  const t = useTranslations("profile");
  return (
    <Card className="grid justify-items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-lingrow-orange-soft text-lingrow-primary-hover">
        <BarChart3 className="size-7" aria-hidden />
      </span>
      <h2 className="text-lg font-bold text-white">{t("noActivityTitle")}</h2>
      <p className="max-w-sm text-sm text-lingrow-text">{t("noActivityText")}</p>
      <Link
        href="/library"
        className="mt-1 inline-flex h-10 items-center rounded-[10px] bg-lingrow-primary px-4 text-sm font-bold text-lingrow-on-primary transition-colors hover:bg-lingrow-primary-hover focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/50 focus-visible:outline-none"
      >
        {t("startLearning")}
      </Link>
    </Card>
  );
}
