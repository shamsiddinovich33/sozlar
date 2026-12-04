import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { StreakHeatmap } from "@/components/charts/streak-heatmap";
import { WeeklyActivityChart } from "@/components/charts/weekly-activity-chart";
import { AvatarUploader } from "@/components/profile/avatar-uploader";
import { DailyGoalSetting } from "@/components/profile/daily-goal-setting";
import { DeleteAccount } from "@/components/profile/delete-account";
import { DevicesList, type DeviceItem } from "@/components/profile/devices-list";
import { HardestWords } from "@/components/profile/hardest-words";
import { LanguageSetting } from "@/components/profile/language-setting";
import { PasswordForm } from "@/components/profile/password-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { StatTiles } from "@/components/profile/stat-tiles";
import { auth } from "@/lib/auth";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { formatRelative } from "@/lib/dates";
import { listDeviceSessions } from "@/lib/device-sessions";
import { getProfileAccount, getProfileStats } from "@/lib/queries/profile";
import { requireUser } from "@/lib/session";
import { describeUserAgent, formatLocation } from "@/lib/user-agent";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("profile"))("meta") };
}

function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="grid gap-4 rounded-xl bg-card p-5 shadow-sm sm:p-6">
      <div className="grid gap-1">
        <h3 id={id} className="font-bold">
          {title}
        </h3>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function ProfilePage() {
  const { id } = await requireUser();
  const [account, stats, deviceRows, session] = await Promise.all([
    getProfileAccount(id),
    getProfileStats(id),
    listDeviceSessions(id),
    auth(),
  ]);
  if (!account) redirect("/login");
  const [t, td, locale] = await Promise.all([
    getTranslations("profile"),
    getTranslations("profile.device"),
    getLocale(),
  ]);

  const currentId = session?.sessionId;
  const now = new Date();
  const devices: DeviceItem[] = deviceRows
    .map((row) => {
      const { browser, os, kind } = describeUserAgent(row.userAgent);
      return {
        id: row.id,
        title: `${browser ?? td("unknownBrowser")} · ${os ?? td("unknownOs")}`,
        kind,
        location: formatLocation(row.city, row.country),
        signedIn: formatRelative(row.createdAt, locale, now),
        lastSeen: formatRelative(row.lastSeenAt, locale, now),
        current: row.id === currentId,
      };
    })
    // The current device first
    .sort((a, b) => Number(b.current) - Number(a.current));

  return (
    <div className="grid grid-cols-1 gap-8">
      <header className="flex flex-wrap items-center gap-4">
        <AvatarUploader
          name={account.name ?? account.username}
          image={account.image}
          uploadEnabled={getCloudinaryConfig() !== null}
        />
        <div className="grid min-w-0 gap-0.5">
          <h1 className="truncate text-2xl font-bold sm:text-3xl">
            {account.name ?? account.username}
          </h1>
          {account.username && <p className="text-muted-foreground">@{account.username}</p>}
        </div>
      </header>

      <section aria-label={t("stats")} className="grid gap-4">
        <StatTiles stats={stats} />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="min-w-0 rounded-xl bg-card p-5 shadow-sm">
            <WeeklyActivityChart data={stats.weekly} />
          </div>
          <div className="min-w-0 rounded-xl bg-card p-5 shadow-sm">
            <StreakHeatmap
              weeks={stats.heatmap}
              streak={stats.streak}
              activeDays={stats.activeDays}
            />
          </div>
        </div>
      </section>

      <HardestWords words={stats.hardest} />

      <section aria-labelledby="settings-title" className="grid gap-4">
        <h2 id="settings-title" className="text-lg font-bold">
          {t("settings")}
        </h2>
        <SettingsSection id="settings-profile" title={t("profileInfo")}>
          <ProfileForm
            defaults={{
              name: account.name ?? "",
              username: account.username ?? "",
              email: account.email,
            }}
          />
        </SettingsSection>
        <SettingsSection id="settings-password" title={t("password")}>
          <PasswordForm hasPassword={account.hasPassword} />
        </SettingsSection>
        <SettingsSection id="settings-devices" title={t("devices")} description={t("devicesText")}>
          <DevicesList devices={devices} currentTracked={!!currentId} />
        </SettingsSection>
        <SettingsSection
          id="settings-daily-goal"
          title={t("dailyGoal")}
          description={t("dailyGoalText")}
        >
          <DailyGoalSetting initial={account.dailyGoal} />
        </SettingsSection>
        <SettingsSection
          id="settings-language"
          title={t("language")}
          description={t("languageText")}
        >
          <LanguageSetting />
        </SettingsSection>
        <SettingsSection
          id="settings-danger"
          title={t("deleteAccount")}
          description={t("deleteAccountText")}
        >
          <div>
            <DeleteAccount username={account.username ?? ""} hasPassword={account.hasPassword} />
          </div>
        </SettingsSection>
      </section>
    </div>
  );
}
