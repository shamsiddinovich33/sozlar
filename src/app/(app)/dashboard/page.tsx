import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenText } from "lucide-react";

import { ContinueCarousel } from "@/components/dashboard/continue-carousel";
import { EmptyState } from "@/components/sets/empty-state";
import { SetListItem } from "@/components/sets/set-list-item";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/session";
import { getContinueSets, getRecentSets } from "@/lib/queries/sets";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("dashboard"))("meta") };
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [continueSets, recentSets] = await Promise.all([
    getContinueSets(user.id),
    getRecentSets(user.id),
  ]);
  const firstName = user.name?.split(" ")[0] ?? user.username;
  const t = await getTranslations("dashboard");

  return (
    <div className="grid grid-cols-1 gap-10">
      <h1 className="text-2xl font-bold sm:text-3xl">{t("hello", { name: firstName ?? "" })}</h1>

      {continueSets.length > 0 && (
        <section aria-labelledby="continue-title" className="grid grid-cols-1 gap-4">
          <h2 id="continue-title" className="flex h-10 items-center text-lg font-bold">
            {t("continue")}
          </h2>
          <ContinueCarousel sets={continueSets} />
        </section>
      )}

      <section aria-labelledby="recent-title" className="grid gap-4">
        <h2 id="recent-title" className="text-lg font-bold">
          {t("recent")}
        </h2>
        {recentSets.length > 0 ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {recentSets.map((set) => (
              <SetListItem key={set.id} set={set} />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={BookOpenText}
            title={t("emptyTitle")}
            description={t("emptyText")}
            action={
              <Button asChild variant="cta" size="lg">
                <Link href="/sets/new">{t("emptyAction")}</Link>
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
