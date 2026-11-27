import type { Metadata } from "next";

import { SetEditor } from "@/components/set-editor/set-editor";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("editor"))("metaNew") };
}

export default function NewSetPage() {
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
        cards: [],
      }}
    />
  );
}
