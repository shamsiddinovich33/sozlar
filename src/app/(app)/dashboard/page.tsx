import type { Metadata } from "next";

import { EmptyState } from "@/components/dashboard/empty-state";
import { SetCard } from "@/components/dashboard/set-card";
import { SetListItem } from "@/components/dashboard/set-list-item";
import { StreakBadge } from "@/components/dashboard/streak-badge";
import { TodayStudyCard } from "@/components/dashboard/today-study-card";
import { Card } from "@/components/dashboard/card";
import { getDashboardData } from "@/lib/queries/dashboard";
import { requireUser } from "@/lib/session";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("dashboard"))("meta") };
}

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getDashboardData(user.id);
  const firstName = user.name?.trim().split(/\s+/)[0] || user.username || "";
  const t = await getTranslations("dashboard");

  return (
    <div className="lingrow-stagger-50 mx-auto grid w-full max-w-[960px] grid-cols-1 gap-10">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[28px] leading-tight font-extrabold tracking-tight text-white sm:text-[32px]">
          {t("hello", { name: firstName })}
        </h1>
        <StreakBadge days={data.streak} />
      </div>

      {data.isEmpty ? (
        <EmptyState />
      ) : (
        <TodayStudyCard
          today={data.today}
          practicedToday={data.practicedToday}
          dailyGoal={data.dailyGoal}
        />
      )}

      {data.continueSets.length > 0 && (
        <section aria-labelledby="continue-title" className="grid grid-cols-1 gap-4">
          <h2 id="continue-title" className="text-lg font-bold text-white">
            {t("continueLearning")}
          </h2>
          <ul
            aria-label={t("carousel")}
            className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 pt-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {data.continueSets.map((set) => (
              <li key={set.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <SetCard set={set} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.recentSets.length > 0 && (
        <section aria-labelledby="recent-title" className="grid gap-4">
          <h2 id="recent-title" className="text-lg font-bold text-white">
            {t("recentSets")}
          </h2>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-white/[0.06]">
              {data.recentSets.map((set) => (
                <SetListItem key={set.id} set={set} />
              ))}
            </ul>
          </Card>
        </section>
      )}
    </div>
  );
}
