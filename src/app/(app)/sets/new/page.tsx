import type { Metadata } from "next";

import { SetEditor } from "@/components/set-editor/set-editor";
import { getLocale, getTranslations } from "next-intl/server";
import { DEFAULT_TERM_LANGUAGE } from "@/lib/set-languages";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("editor"))("metaNew") };
}

export default async function NewSetPage() {
  // Definitions are usually written in the learner's own language.
  const locale = await getLocale();
  return (
    <SetEditor
      initial={{
        setId: null,
        title: "",
        description: "",
        visibility: "PRIVATE",
        hasPassword: false,
        allowCopy: false,
        discoverable: false,
        termLang: DEFAULT_TERM_LANGUAGE,
        definitionLang: locale,
        cards: [],
      }}
    />
  );
}
