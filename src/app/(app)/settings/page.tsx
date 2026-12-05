import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AvatarUploader } from "@/components/profile/avatar-uploader";
import { DailyGoalSetting } from "@/components/profile/daily-goal-setting";
import { DeleteAccount } from "@/components/profile/delete-account";
import { DevicesList, type DeviceItem } from "@/components/profile/devices-list";
import { LanguageSetting } from "@/components/profile/language-setting";
import { PasswordForm } from "@/components/profile/password-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { EmailStatus } from "@/components/verify/email-status";
import { SettingsNav } from "@/components/settings/settings-nav";
import { SettingsSection } from "@/components/settings/settings-section";
import { auth } from "@/lib/auth";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { formatRelative } from "@/lib/dates";
import { listDeviceSessions } from "@/lib/device-sessions";
import { isEmailVerificationEnabled } from "@/lib/email-verification";
import { getProfileAccount } from "@/lib/queries/profile";
import { requireUser } from "@/lib/session";
import { describeUserAgent, formatLocation } from "@/lib/user-agent";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("settings"))("meta") };
}

/** Account settings: profile, password, devices, daily goal, language and deletion. */
export default async function SettingsPage() {
  const { id } = await requireUser();
  const [account, deviceRows, session] = await Promise.all([
    getProfileAccount(id),
    listDeviceSessions(id),
    auth(),
  ]);
  if (!account) redirect("/login");
  const [t, ts, td, locale] = await Promise.all([
    getTranslations("profile"),
    getTranslations("settings"),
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
    <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{ts("title")}</h1>
        <p className="text-lingrow-text">{ts("subtitle")}</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <SettingsNav />
        <div className="grid min-w-0 gap-5">
          <SettingsSection id="profile" title={t("profileInfo")}>
            <AvatarUploader
              name={account.name ?? account.username}
              image={account.image}
              uploadEnabled={getCloudinaryConfig() !== null}
            />
            <ProfileForm
              defaults={{
                name: account.name ?? "",
                username: account.username ?? "",
                email: account.email,
              }}
            />
            {isEmailVerificationEnabled() && <EmailStatus verified={account.emailVerified} />}
          </SettingsSection>
          <SettingsSection id="password" title={t("password")}>
            <PasswordForm hasPassword={account.hasPassword} />
          </SettingsSection>
          <SettingsSection id="devices" title={t("devices")} description={t("devicesText")}>
            <DevicesList devices={devices} currentTracked={!!currentId} />
          </SettingsSection>
          <SettingsSection id="daily-goal" title={t("dailyGoal")} description={t("dailyGoalText")}>
            <DailyGoalSetting initial={account.dailyGoal} />
          </SettingsSection>
          <SettingsSection id="language" title={t("language")} description={t("languageText")}>
            <LanguageSetting />
          </SettingsSection>
          <SettingsSection
            id="danger"
            danger
            title={ts("danger")}
            description={t("deleteAccountText")}
          >
            <div>
              <DeleteAccount username={account.username ?? ""} hasPassword={account.hasPassword} />
            </div>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
