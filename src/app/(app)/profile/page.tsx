import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Settings } from "lucide-react";

import { StreakHeatmap } from "@/components/charts/streak-heatmap";
import { WeeklyActivityChart } from "@/components/charts/weekly-activity-chart";
import { AvatarButton } from "@/components/profile/avatar-uploader";
import { HardestWords } from "@/components/profile/hardest-words";
import { NoActivity } from "@/components/profile/no-activity";
import { StatTiles } from "@/components/profile/stat-tiles";
import { Card } from "@/components/ui/card";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { LOCALE_TAGS, isLocale } from "@/i18n/config";
import { getProfileAccount, getProfileStats } from "@/lib/queries/profile";
import { requireUser } from "@/lib/session";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("profile"))("meta") };
}

/** The user's statistics and activity; account settings live on /settings. */
export default async function ProfilePage() {
  const { id } = await requireUser();
  const [account, stats] = await Promise.all([getProfileAccount(id), getProfileStats(id)]);
  if (!account) redirect("/login");
  const [t, tn, locale] = await Promise.all([
    getTranslations("profile"),
    getTranslations("nav"),
    getLocale(),
  ]);
  const memberSince = new Intl.DateTimeFormat(isLocale(locale) ? LOCALE_TAGS[locale] : undefined, {
    month: "long",
    year: "numeric",
  }).format(account.createdAt);
  const hasActivity = stats.activeDays > 0 || stats.weekly.some((d) => d.count > 0);

  return (
    <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 gap-8">
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:flex sm:gap-5">
        <AvatarButton
          name={account.name ?? account.username}
          image={account.image}
          uploadEnabled={getCloudinaryConfig() !== null}
        />
        <div className="grid min-w-0 gap-0.5 sm:flex-1">
          <h1 className="truncate text-2xl font-extrabold text-white sm:text-3xl">
            {account.name ?? account.username}
          </h1>
          {account.username && <p className="truncate text-lingrow-text">@{account.username}</p>}
          <p className="text-sm text-lingrow-subtle">{t("memberSince", { date: memberSince })}</p>
        </div>
        <Link
          href="/settings"
          className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-white/[0.12] px-4 text-sm font-semibold text-white transition-colors hover:border-lingrow-primary/45 hover:bg-white/[0.04] focus-visible:ring-[3px] focus-visible:ring-lingrow-primary/40 focus-visible:outline-none"
        >
          <Settings className="size-4" aria-hidden />
          {tn("settings")}
        </Link>
      </header>

      <section aria-label={t("stats")} className="grid gap-4">
        <StatTiles stats={stats} />
        {hasActivity ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="min-w-0 p-5">
              <WeeklyActivityChart data={stats.weekly} today={stats.today} />
            </Card>
            <Card className="min-w-0 p-5">
              <StreakHeatmap
                weeks={stats.heatmap}
                streak={stats.streak}
                activeDays={stats.activeDays}
              />
            </Card>
          </div>
        ) : (
          <NoActivity />
        )}
      </section>

      <HardestWords words={stats.hardest} />
    </div>
  );
}
