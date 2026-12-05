import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ContactText } from "@/components/legal/contact-text";
import { LegalPage } from "@/components/legal/legal-page";
import { PRIVACY_SECTIONS } from "@/lib/legal";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.privacy");
  return { title: t("title"), alternates: { canonical: "/privacy" } };
}

export default async function Page() {
  const t = await getTranslations("legal.privacy");
  return (
    <LegalPage
      title={t("title")}
      intro={t("intro")}
      sections={PRIVACY_SECTIONS.map((id) => ({
        id,
        title: t(`sections.${id}.title`),
        text: t(`sections.${id}.text`),
      }))}
      contact={<ContactText />}
    />
  );
}
